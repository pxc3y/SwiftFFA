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
    .setName('setup-tickets')
    .setDescription('Post the support ticket creation panel in this channel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const embed = brandedEmbed()
      .setTitle('Ticket Creation')
      .setDescription(
        'Click on the button to file a ticket and our team will try their best to assist you in the best way we can!',
      )
      .setImage(`attachment://${config.logoAttachmentName}`);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('create_ticket')
        .setLabel('Create Ticket')
        .setEmoji('🎫')
        .setStyle(ButtonStyle.Primary),
    );

    await interaction.channel.send({
      embeds: [embed],
      files: [logoAttachment()],
      components: [row],
    });

    await interaction.reply({ content: '✅ Ticket panel posted.', ephemeral: true });
  },
};
