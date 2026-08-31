const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const config = require('../config');

/** Returns the logo as a Discord attachment, ready to be sent alongside an embed. */
function logoAttachment() {
  return new AttachmentBuilder(config.logoPath, {
    name: config.logoAttachmentName,
  });
}

/** Base branded embed: blue color, SwiftFFA logo as the small "author" icon. */
function brandedEmbed() {
  return new EmbedBuilder()
    .setColor(config.color)
    .setAuthor({
      name: config.serverName,
      iconURL: `attachment://${config.logoAttachmentName}`,
    })
    .setFooter({
      text: `${config.serverName} • Thank you for supporting us!`,
      iconURL: `attachment://${config.logoAttachmentName}`,
    })
    .setTimestamp();
}

module.exports = { logoAttachment, brandedEmbed };
