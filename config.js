require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,

  // Branding
  serverName: 'SwiftFFA',
  logoPath: './assets/logo.png',
  logoAttachmentName: 'logo.png',
  // Reference the attached logo from any embed with:  attachment://logo.png
  color: 0x1E90FF,        // Primary blue
  colorSuccess: 0x2ECC71,
  colorDanger: 0xE74C3C,
  colorWarning: 0xF1C40F,

  // Channel / role IDs (from .env)
  welcomeChannelId: process.env.WELCOME_CHANNEL_ID,
  ticketCategoryId: process.env.TICKET_CATEGORY_ID,
  applicationCategoryId: process.env.APPLICATION_CATEGORY_ID,
  applicationLogChannelId: process.env.APPLICATION_LOG_CHANNEL_ID,
  purchaseChannelId: process.env.PURCHASE_CHANNEL_ID,
  supportRoleId: process.env.SUPPORT_ROLE_ID,
  staffRoleId: process.env.STAFF_ROLE_ID,
  memberRoleId: process.env.MEMBER_ROLE_ID,

  // Application roles available to apply for
  applicationRoles: [
    { id: 'helper', label: 'Helper', emoji: '🧰' },
    { id: 'moderator', label: 'Moderator', emoji: '🛡️' },
    { id: 'developer', label: 'Developer', emoji: '👨‍💻' },
  ],

  // Bot presence
  presence: {
    status: 'online',
    activityName: 'over SwiftFFA',
    activityType: 3, // Watching
  },
};
