const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');
const config = require('../config');
const { brandedEmbed, logoAttachment } = require('../utils/embeds');
const { createPrivateChannel, sendTicketIntro } = require('../utils/tickets');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction) {
    try {
      if (interaction.isChatInputCommand()) return handleSlashCommand(interaction);
      if (interaction.isButton()) return handleButton(interaction);
      if (interaction.isModalSubmit()) return handleModal(interaction);
    } catch (err) {
      console.error('Interaction error:', err);
      const payload = { content: '❌ Something went wrong handling that interaction.', ephemeral: true };
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  },
};

// ---------------------------------------------------------------------------
// Slash commands
// ---------------------------------------------------------------------------
async function handleSlashCommand(interaction) {
  const command = interaction.client.commands.get(interaction.commandName);
  if (!command) return;
  await command.execute(interaction);
}

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------
async function handleButton(interaction) {
  const { customId } = interaction;

  if (customId === 'create_ticket') return createTicket(interaction);
  if (customId === 'close_ticket') return closeTicket(interaction);
  if (customId.startsWith('apply_')) return startApplication(interaction, customId.replace('apply_', ''));
  if (customId.startsWith('app_accept_')) return resolveApplication(interaction, true);
  if (customId.startsWith('app_deny_')) return resolveApplication(interaction, false);
}

async function createTicket(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const guild = interaction.guild;
  const existing = guild.channels.cache.find(
    (c) => c.name === `ticket-${interaction.user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
  );
  if (existing) {
    return interaction.editReply({ content: `You already have an open ticket: ${existing}` });
  }

  const channel = await createPrivateChannel(guild, interaction.user, {
    prefix: 'ticket',
    categoryId: config.ticketCategoryId,
    extraRoleId: config.supportRoleId,
    topic: `Support ticket for ${interaction.user.tag} (${interaction.user.id})`,
  });

  await sendTicketIntro(channel, interaction.user, {
    title: '🎫 Support Ticket',
    description:
      "Thanks for reaching out! Please describe your issue in as much detail as possible and a staff member will be with you shortly.\n\nClick **Close Ticket** below when your issue has been resolved.",
    pingRoleId: config.supportRoleId,
  });

  await interaction.editReply({ content: `✅ Your ticket has been created: ${channel}` });
}

async function closeTicket(interaction) {
  await interaction.reply({ content: '🔒 Closing this ticket in 5 seconds...' });
  setTimeout(() => {
    interaction.channel.delete().catch(() => {});
  }, 5000);
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
const APPLICATION_QUESTIONS = {
  helper: [
    { id: 'age', label: 'Your age & timezone', style: TextInputStyle.Short },
    { id: 'experience', label: 'Prior moderation/helper experience', style: TextInputStyle.Paragraph },
    { id: 'why', label: 'Why do you want to be a Helper?', style: TextInputStyle.Paragraph },
  ],
  moderator: [
    { id: 'age', label: 'Your age & timezone', style: TextInputStyle.Short },
    { id: 'experience', label: 'Prior moderation experience', style: TextInputStyle.Paragraph },
    { id: 'scenario', label: 'How would you handle a rule-breaker?', style: TextInputStyle.Paragraph },
  ],
  developer: [
    { id: 'age', label: 'Your age & timezone', style: TextInputStyle.Short },
    { id: 'stack', label: 'Languages/frameworks you know', style: TextInputStyle.Short },
    { id: 'portfolio', label: 'Portfolio / GitHub / past projects', style: TextInputStyle.Paragraph },
  ],
};

function roleLabel(roleId) {
  return config.applicationRoles.find((r) => r.id === roleId)?.label || roleId;
}

async function startApplication(interaction, roleId) {
  const questions = APPLICATION_QUESTIONS[roleId];
  if (!questions) {
    return interaction.reply({ content: '⚠️ Unknown application role.', ephemeral: true });
  }

  const modal = new ModalBuilder()
    .setCustomId(`application_modal_${roleId}`)
    .setTitle(`${roleLabel(roleId)} Application`);

  const rows = questions.map((q) =>
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId(q.id)
        .setLabel(q.label)
        .setStyle(q.style)
        .setRequired(true)
        .setMaxLength(q.style === TextInputStyle.Paragraph ? 1000 : 100),
    ),
  );

  modal.addComponents(...rows);
  await interaction.showModal(modal);
}

async function handleModal(interaction) {
  if (!interaction.customId.startsWith('application_modal_')) return;

  await interaction.deferReply({ ephemeral: true });

  const roleId = interaction.customId.replace('application_modal_', '');
  const questions = APPLICATION_QUESTIONS[roleId];

  const answers = questions.map((q) => ({
    name: q.label,
    value: interaction.fields.getTextInputValue(q.id).slice(0, 1024),
  }));

  const embed = brandedEmbed()
    .setTitle(`📝 New ${roleLabel(roleId)} Application`)
    .setDescription(`Submitted by ${interaction.user} (\`${interaction.user.id}\`)`)
    .addFields(answers)
    .setThumbnail(interaction.user.displayAvatarURL({ size: 256 }));

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`app_accept_${interaction.user.id}`)
      .setLabel('Accept')
      .setEmoji('✅')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`app_deny_${interaction.user.id}`)
      .setLabel('Deny')
      .setEmoji('❌')
      .setStyle(ButtonStyle.Danger),
  );

  const logChannel = config.applicationLogChannelId
    ? await interaction.guild.channels.fetch(config.applicationLogChannelId).catch(() => null)
    : null;

  const target = logChannel || interaction.channel;

  await target.send({
    content: config.staffRoleId ? `<@&${config.staffRoleId}>` : undefined,
    embeds: [embed],
    files: [logoAttachment()],
    components: [row],
  });

  await interaction.editReply({
    content: '✅ Your application has been submitted! Staff will review it soon.',
  });
}

async function resolveApplication(interaction, accepted) {
  const isStaff =
    !config.staffRoleId ||
    interaction.member.roles.cache.has(config.staffRoleId) ||
    interaction.member.permissions.has(PermissionFlagsBits.ManageGuild);

  if (!isStaff) {
    return interaction.reply({ content: '❌ Only staff can review applications.', ephemeral: true });
  }

  const applicantId = interaction.customId.split('_').pop();
  const applicant = await interaction.client.users.fetch(applicantId).catch(() => null);

  const oldEmbed = interaction.message.embeds[0];
  const embed = brandedEmbed()
    .setTitle(oldEmbed.title)
    .setDescription(oldEmbed.description)
    .addFields(oldEmbed.fields)
    .setThumbnail(oldEmbed.thumbnail?.url || null)
    .setColor(accepted ? config.colorSuccess : config.colorDanger)
    .addFields({
      name: accepted ? '✅ Accepted by' : '❌ Denied by',
      value: `${interaction.user}`,
    });

  await interaction.update({ embeds: [embed], components: [] });

  if (applicant) {
    await applicant
      .send(
        accepted
          ? `🎉 Congratulations! Your application for **${config.serverName}** has been **accepted**. Staff will be in touch soon.`
          : `Thanks for applying to **${config.serverName}**. Unfortunately your application was **not accepted** this time. Feel free to apply again in the future!`,
      )
      .catch(() => {});
  }
}
