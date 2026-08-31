const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config');
const { brandedEmbed, logoAttachment } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purchase')
    .setDescription('Announce a store purchase (staff/webhook use).')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addUserOption((opt) =>
      opt.setName('buyer').setDescription('Who made the purchase').setRequired(true),
    )
    .addStringOption((opt) =>
      opt.setName('package').setDescription('Package purchased, e.g. "x1 Unban"').setRequired(true),
    )
    .addStringOption((opt) =>
      opt.setName('amount').setDescription('Amount spent, e.g. "7.70"').setRequired(true),
    )
    .addStringOption((opt) =>
      opt.setName('currency').setDescription('Currency symbol').setRequired(false),
    ),

  async execute(interaction) {
    const buyer = interaction.options.getUser('buyer');
    const pkg = interaction.options.getString('package');
    const amount = interaction.options.getString('amount');
    const currency = interaction.options.getString('currency') || '€';

    const channel = config.purchaseChannelId
      ? await interaction.guild.channels.fetch(config.purchaseChannelId).catch(() => null)
      : interaction.channel;

    if (!channel) {
      return interaction.reply({
        content: '⚠️ Could not find the configured purchase channel. Check `PURCHASE_CHANNEL_ID` in your .env.',
        ephemeral: true,
      });
    }

    const embed = brandedEmbed()
      .setTitle('🎉 New Purchase!')
      .setDescription(
        `Thank you for your support, **${buyer.username}**! Your purchase has been processed successfully.`,
      )
      .addFields(
        { name: '📦 Package', value: `\`${pkg}\` and spent ${currency}${amount}`, inline: true },
        { name: '🛒 Store', value: `[Visit Store](https://store.${config.serverName.toLowerCase()}.com)`, inline: true },
      )
      .setThumbnail(buyer.displayAvatarURL({ size: 256 }));

    await channel.send({ embeds: [embed], files: [logoAttachment()] });

    await interaction.reply({ content: `✅ Purchase announced in ${channel}.`, ephemeral: true });
  },
};
