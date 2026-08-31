const config = require('../config');
const { brandedEmbed, logoAttachment } = require('../utils/embeds');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    // Auto-assign member role, if configured
    if (config.memberRoleId) {
      const role = member.guild.roles.cache.get(config.memberRoleId);
      if (role) await member.roles.add(role).catch(() => {});
    }

    if (!config.welcomeChannelId) return;

    const channel = await member.guild.channels
      .fetch(config.welcomeChannelId)
      .catch(() => null);
    if (!channel) return;

    const embed = brandedEmbed()
      .setTitle(`👋 Welcome to ${config.serverName}!`)
      .setDescription(
        `Hey ${member}, glad to have you here!\nYou are member **#${member.guild.memberCount}**.`,
      )
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setImage(`attachment://${config.logoAttachmentName}`);

    await channel.send({
      content: `${member}`,
      embeds: [embed],
      files: [logoAttachment()],
    });
  },
};
