import { Client, GatewayIntentBits, REST, Routes, Collection, ActivityType } from 'discord.js';
import { config, validateConfig } from './config.js';
import { StatsManager } from './statsManager.js';
import { VideoMonitor } from './videoMonitor.js';
import { LiveStreamMonitor } from './liveStreamMonitor.js';
import * as statsCommand from './statsCommand.js';
import * as checkCommand from './checkCommand.js';
import * as resetCommand from './resetCommand.js';
import * as statusCommand from './statusCommand.js';
import * as helpCommand from './helpCommand.js';

validateConfig();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

client.config = config;
client.commands = new Collection();

client.commands.set(statsCommand.data.name, statsCommand);
client.commands.set(checkCommand.data.name, checkCommand);
client.commands.set(resetCommand.data.name, resetCommand);
client.commands.set(statusCommand.data.name, statusCommand);
client.commands.set(helpCommand.data.name, helpCommand);

const statsManager = new StatsManager(client);
const videoMonitor = new VideoMonitor(client);
const liveStreamMonitor = new LiveStreamMonitor(client);

client.once('ready', async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log(`📺 Monitoring YouTube channel: ${config.youtube.channelId}`);
  console.log(`⏱️  Update interval: ${config.updateInterval / 1000} seconds\n`);

  client.user.setActivity('YouTube Notifications', { type: ActivityType.Watching });

  await registerCommands();

  await statsManager.initialize();
  await videoMonitor.initialize();
  await liveStreamMonitor.initialize();

  await statsManager.updateStats();

  setInterval(async () => {
    await Promise.all([
      statsManager.updateStats(),
      videoMonitor.checkForNewVideos(),
    ]);
  }, config.updateInterval);

  setInterval(async () => {
    await liveStreamMonitor.checkIfLive();
  }, 60000);

  console.log('🚀 Bot is fully operational!\n');
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) return;

  try {
    if (interaction.commandName === 'stats') {
      await command.execute(interaction, statsManager, liveStreamMonitor);
    } else if (interaction.commandName === 'check') {
      await command.execute(interaction, statsManager, videoMonitor, liveStreamMonitor);
    } else if (interaction.commandName === 'reset') {
      await command.execute(interaction, videoMonitor);
    } else if (interaction.commandName === 'status') {
      await command.execute(interaction, liveStreamMonitor);
    } else if (interaction.commandName === 'help') {
      await command.execute(interaction);
    }
  } catch (error) {
    console.error('Error executing command:', error);
    const reply = {
      content: 'There was an error executing this command.',
      ephemeral: true,
    };
    
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

async function registerCommands() {
  const commands = [
    statsCommand.data.toJSON(),
    checkCommand.data.toJSON(),
    resetCommand.data.toJSON(),
    statusCommand.data.toJSON(),
    helpCommand.data.toJSON(),
  ];

  const rest = new REST({ version: '10' }).setToken(config.discord.token);

  try {
    console.log('🔄 Registering slash commands...');

    await rest.put(
      Routes.applicationGuildCommands(client.user.id, config.discord.guildId),
      { body: commands },
    );

    console.log('✅ Slash commands registered successfully\n');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
}

client.login(config.discord.token);

process.on('unhandledRejection', error => {
  console.error('Unhandled promise rejection:', error);
});
