const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config');
const { brandedEmbed, logoAttachment } = require('../utils/embeds');

const RULES = [
  {
    title: '1. Be Respectful',
    value:
      "Treat all members with respect. No harassment, hate speech, discrimination, or personal attacks. We're all here to help each other.",
  },
  {
    title: '2. No Spam or Self-Promotion',
    value:
      "Don't spam messages, links, or promote your products/services outside designated channels. Use the marketplace for selling.",
  },
  {
    title: '3. No Scamming or Fraud',
    value:
      'Any attempt to scam, defraud, or deceive other members will result in an immediate permanent ban.',
  },
  {
    title: '4. Keep It Legal',
    value: "Don't share pirated content, leaked assets, or anything that violates copyright.",
  },
  {
    title: '5. Use Appropriate Channels',
    value: 'Post in the correct channels. Support questions go in support, general chat in general, etc.',
  },
  {
    title: '6. No NSFW Content',
    value: 'Keep all content appropriate. No explicit, graphic, or NSFW material anywhere on the server.',
  },
  {
    title: '7. Follow Discord ToS',
    value: 'All Discord Terms of Service and Community Guidelines apply here.',
  },
  {
    title: '8. Listen to Staff',
    value: 'Staff decisions are final. If you have concerns, DM a moderator respectfully.',
  },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-rules')
    .setDescription('Post the server rules embed in this channel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const embed = brandedEmbed()
      .setTitle('📋 Server Rules')
      .setDescription('Please read and follow these rules to keep our community safe and enjoyable for everyone.')
      .addFields(RULES.map((r) => ({ name: r.title, value: r.value })))
      .setFooter({ text: 'Breaking these rules will result in sanctions' });

    await interaction.channel.send({
      embeds: [embed],
      files: [logoAttachment()],
    });

    await interaction.reply({ content: '✅ Rules posted.', ephemeral: true });
  },
};
