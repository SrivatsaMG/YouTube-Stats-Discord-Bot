import dotenv from 'dotenv';
dotenv.config();

export const config = {
  discord: {
    token: process.env.DISCORD_BOT_TOKEN,
    guildId: process.env.DISCORD_GUILD_ID,
    logChannelId: process.env.LOG_CHANNEL_ID,
    statsCategoryId: process.env.STATS_CATEGORY_ID || null,
    subsVoiceChannelId: process.env.SUBS_VOICE_CHANNEL_ID || null,
    viewsVoiceChannelId: process.env.VIEWS_VOICE_CHANNEL_ID || null,
    watchHoursVoiceChannelId: process.env.WATCH_HOURS_VOICE_CHANNEL_ID || null,
  },
  youtube: {
    channelId: process.env.YOUTUBE_CHANNEL_ID,
  },
  messages: {
    newVideoTemplate: process.env.NEW_VIDEO_MESSAGE || '📢 New drop! ▶ {title} → {link}',
  },
  admins: process.env.ADMIN_USER_IDS ? process.env.ADMIN_USER_IDS.split(',').map(id => id.trim()) : [],
  updateInterval: parseInt(process.env.UPDATE_INTERVAL || '30') * 1000,
};

export function validateConfig() {
  const required = [
    'DISCORD_BOT_TOKEN',
    'DISCORD_GUILD_ID',
    'YOUTUBE_CHANNEL_ID',
    'LOG_CHANNEL_ID',
  ];

  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
