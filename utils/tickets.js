const {
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} = require('discord.js');
const config = require('../config');
const { brandedEmbed, logoAttachment } = require('./embeds');

/**
 * Creates a private ticket channel for a user.
 * @param {import('discord.js').Guild} guild
 * @param {import('discord.js').User} user
 * @param {object} opts
 * @param {string} opts.prefix - channel name prefix, e.g. "ticket" or "application"
 * @param {string} opts.categoryId - category to place the channel under
 * @param {string} [opts.extraRoleId] - additional role (e.g. support/staff) to grant access
 * @param {string} opts.topic - channel topic
 */
async function createPrivateChannel(guild, user, opts) {
  const { prefix, categoryId, extraRoleId, topic } = opts;

  const safeName = `${prefix}-${user.username}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .slice(0, 90);

  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel],
    },
    {
      id: user.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
      ],
    },
    {
      id: guild.members.me.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    },
  ];

  if (extraRoleId) {
    overwrites.push({
      id: extraRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    });
  }

  const channel = await guild.channels.create({
    name: safeName,
    type: ChannelType.GuildText,
    parent: categoryId || undefined,
    topic,
    permissionOverwrites: overwrites,
  });

  return channel;
}

/** Standard "close ticket" button row used in both ticket & application channels. */
function closeButtonRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('close_ticket')
      .setLabel('Close Ticket')
      .setEmoji('🔒')
      .setStyle(ButtonStyle.Danger),
  );
}

/** Sends the intro message inside a freshly-created ticket channel. */
async function sendTicketIntro(channel, user, opts) {
  const { title, description, pingRoleId } = opts;

  const embed = brandedEmbed()
    .setTitle(title)
    .setDescription(description)
    .setThumbnail(`attachment://${config.logoAttachmentName}`);

  await channel.send({
    content: `${user}${pingRoleId ? ` <@&${pingRoleId}>` : ''}`,
    embeds: [embed],
    files: [logoAttachment()],
    components: [closeButtonRow()],
  });
}

module.exports = { createPrivateChannel, closeButtonRow, sendTicketIntro };
