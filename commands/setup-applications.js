const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const config = require('../config');
const { brandedEmbed, logoAttachment } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-applications')
    .setDescription('Post the staff application panel in this channel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const embed = brandedEmbed()
      .setTitle(`${config.serverName} | #1 CPVP Network | Staff Applications`)
      .setDescription(
        "Interested in joining the team? Pick a role below to start your application.\nYou'll fill it out right here through a short pop-up form — no need to run any commands.",
      );

    const row = new ActionRowBuilder().addComponents(
      config.applicationRoles.map((role) =>
        new ButtonBuilder()
          .setCustomId(`apply_${role.id}`)
          .setLabel(role.label)
          .setEmoji(role.emoji)
          .setStyle(ButtonStyle.Primary),
      ),
    );

    await interaction.channel.send({
      embeds: [embed],
      files: [logoAttachment()],
      components: [row],
    });

    await interaction.reply({ content: '✅ Application panel posted.', ephemeral: true });
  },
};
