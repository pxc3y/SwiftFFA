const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  Partials,
  Collection,
  ActivityType,
} = require('discord.js');
const config = require('./config');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember],
});

// ---- Load commands ----
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs
  .readdirSync(commandsPath)
  .filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command?.data?.name) {
    client.commands.set(command.data.name, command);
  }
}

// ---- Load events ----
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs
  .readdirSync(eventsPath)
  .filter((file) => file.endsWith('.js'));

for (const file of eventFiles) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

client.once('ready', async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  client.user.setPresence({
    status: config.presence.status,
    activities: [
      {
        name: config.presence.activityName,
        type: ActivityType.Watching,
      },
    ],
  });

  // Optional: set the bot's avatar to the SwiftFFA logo on first run.
  // Discord rate-limits avatar changes, so this only runs when explicitly enabled.
  if (process.env.SET_AVATAR_ON_START === 'true') {
    try {
      await client.user.setAvatar(config.logoPath);
      console.log('🖼️  Bot avatar updated to SwiftFFA logo.');
    } catch (err) {
      console.warn('⚠️  Could not set bot avatar (likely rate-limited):', err.message);
    }
  }
});

client.login(config.token);

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});
