import { ChannelType, PermissionFlagsBits } from 'discord.js';
import { scrapeChannelStats } from './youtube.js';
import { config } from './config.js';

export class StatsManager {
  constructor(client) {
    this.client = client;
    this.guild = null;
    this.category = null;
    this.subsChannel = null;
    this.viewsChannel = null;
    this.watchHoursChannel = null;
    this.lastStats = null;
  }

  async initialize() {
    try {
      this.guild = await this.client.guilds.fetch(config.discord.guildId);
      
      if (config.discord.statsCategoryId) {
        this.category = await this.guild.channels.fetch(config.discord.statsCategoryId);
      }

      if (config.discord.subsVoiceChannelId) {
        this.subsChannel = await this.guild.channels.fetch(config.discord.subsVoiceChannelId);
      }
      
      if (config.discord.viewsVoiceChannelId) {
        this.viewsChannel = await this.guild.channels.fetch(config.discord.viewsVoiceChannelId);
      }
      
      if (config.discord.watchHoursVoiceChannelId) {
        this.watchHoursChannel = await this.guild.channels.fetch(config.discord.watchHoursVoiceChannelId);
      }

      if (!this.category || !this.subsChannel || !this.viewsChannel || !this.watchHoursChannel) {
        console.log('Creating stats channels...');
        await this.createStatsChannels();
      }

      console.log('Stats manager initialized successfully');
    } catch (error) {
      console.error('Error initializing stats manager:', error);
    }
  }

  async createStatsChannels() {
    try {
      if (!this.category) {
        this.category = await this.guild.channels.create({
          name: '📊 YouTube Stats',
          type: ChannelType.GuildCategory,
          permissionOverwrites: [
            {
              id: this.guild.id,
              deny: [PermissionFlagsBits.Connect],
            },
          ],
        });
        console.log(`Created stats category: ${this.category.id}`);
      }

      if (!this.subsChannel) {
        this.subsChannel = await this.guild.channels.create({
          name: '🎯 Subs: Loading...',
          type: ChannelType.GuildVoice,
          parent: this.category.id,
          permissionOverwrites: [
            {
              id: this.guild.id,
              deny: [PermissionFlagsBits.Connect],
            },
          ],
        });
        console.log(`Created subscribers channel: ${this.subsChannel.id}`);
      }

      if (!this.viewsChannel) {
        this.viewsChannel = await this.guild.channels.create({
          name: '👁️ Views: Loading...',
          type: ChannelType.GuildVoice,
          parent: this.category.id,
          permissionOverwrites: [
            {
              id: this.guild.id,
              deny: [PermissionFlagsBits.Connect],
            },
          ],
        });
        console.log(`Created views channel: ${this.viewsChannel.id}`);
      }

      if (!this.watchHoursChannel) {
        this.watchHoursChannel = await this.guild.channels.create({
          name: '⌛ Watch: N/A',
          type: ChannelType.GuildVoice,
          parent: this.category.id,
          permissionOverwrites: [
            {
              id: this.guild.id,
              deny: [PermissionFlagsBits.Connect],
            },
          ],
        });
        console.log(`Created watch hours channel: ${this.watchHoursChannel.id}`);
      }

      console.log('\n✅ Stats channels created! Add these IDs to your .env file:');
      console.log(`STATS_CATEGORY_ID=${this.category.id}`);
      console.log(`SUBS_VOICE_CHANNEL_ID=${this.subsChannel.id}`);
      console.log(`VIEWS_VOICE_CHANNEL_ID=${this.viewsChannel.id}`);
      console.log(`WATCH_HOURS_VOICE_CHANNEL_ID=${this.watchHoursChannel.id}\n`);
    } catch (error) {
      console.error('Error creating stats channels:', error);
    }
  }

  async updateStats() {
    try {
      const stats = await scrapeChannelStats(config.youtube.channelId);
      this.lastStats = stats;

      if (this.subsChannel) {
        await this.subsChannel.setName(`🎯 Subs: ${stats.subscribers}`);
      }

      if (this.viewsChannel) {
        await this.viewsChannel.setName(`👁️ Views: ${stats.views}`);
      }

      if (this.watchHoursChannel) {
        await this.watchHoursChannel.setName(`⌛ Watch: ${stats.watchHours}`);
      }

      console.log(`[${new Date().toLocaleTimeString()}] Stats updated - Subs: ${stats.subscribers}, Views: ${stats.views}`);
      return stats;
    } catch (error) {
      console.error('Error updating stats:', error);
      return null;
    }
  }

  getLastStats() {
    return this.lastStats;
  }
}
