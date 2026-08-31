const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('close')
    .setDescription('Close the current ticket or application channel.'),

  async execute(interaction) {
    if (
      !interaction.channel.name.startsWith('ticket-') &&
      !interaction.channel.name.startsWith('application-')
    ) {
      return interaction.reply({
        content: '❌ This command can only be used inside a ticket or application channel.',
        ephemeral: true,
      });
    }

    await interaction.reply({ content: '🔒 Closing this channel in 5 seconds...' });
    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 5000);
  },
};
