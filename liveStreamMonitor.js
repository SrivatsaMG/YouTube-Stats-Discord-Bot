import fetch from 'node-fetch';
import { config } from './config.js';
import { ActivityType } from 'discord.js';

export class LiveStreamMonitor {
  constructor(client) {
    this.client = client;
    this.isLive = false;
    this.currentStreamId = null;
    this.logChannel = null;
  }

  async initialize() {
    try {
      this.logChannel = await this.client.channels.fetch(config.discord.logChannelId);
      console.log('Live stream monitor initialized successfully');
    } catch (error) {
      console.error('Error initializing live stream monitor:', error);
    }
  }

  async checkIfLive() {
    if (!config.youtube.channelId) return;

    try {
      const liveUrl = `https://www.youtube.com/channel/${config.youtube.channelId}/live`;
      const response = await fetch(liveUrl, {
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });

      const html = await response.text();
      const videoIdMatch = html.match(/"videoId":"([^"]+)"/);
      const isLiveMatch = html.match(/"isLive[Broadcast]*":true/i);
      
      if (videoIdMatch && isLiveMatch) {
        const videoId = videoIdMatch[1];
        const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
        
        if (!this.isLive || this.currentStreamId !== videoId) {
          const titleMatch = html.match(/"title":"([^"]+)"/);
          const title = titleMatch ? titleMatch[1].replace(/\\u0026/g, '&').replace(/\\"/g, '"') : 'Live Stream';
          
          await this.sendLiveNotification(videoId, videoUrl, title);
          this.isLive = true;
          this.currentStreamId = videoId;
          
          this.client.user.setActivity(title, { type: ActivityType.Streaming, url: videoUrl });
          console.log(`🔴 LIVE: ${title}`);
        }
      } else {
        if (this.isLive) {
          this.isLive = false;
          this.currentStreamId = null;
          this.client.user.setActivity('YouTube Notifications', { type: ActivityType.Watching });
          console.log('Stream ended');
        }
      }

    } catch (error) {
      if (this.isLive) {
        this.isLive = false;
        this.currentStreamId = null;
        this.client.user.setActivity('YouTube Notifications', { type: ActivityType.Watching });
      }
    }
  }

  async sendLiveNotification(videoId, videoUrl, title) {
    if (!this.logChannel) {
      console.error('Log channel not found');
      return;
    }

    try {
      const embed = {
        color: 0xFF0000,
        title: '🔴 LIVE NOW!',
        description: `**${title}**`,
        url: videoUrl,
        fields: [
          {
            name: 'Watch Now',
            value: videoUrl,
            inline: false,
          }
        ],
        thumbnail: {
          url: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
        },
        timestamp: new Date().toISOString(),
        footer: {
          text: 'YouTube Live',
          icon_url: 'https://www.youtube.com/s/desktop/f506bd45/img/favicon_32.png',
        },
      };

      await this.logChannel.send({ content: '@here Stream is LIVE!', embeds: [embed] });
      console.log(`✅ Sent live notification for: ${title}`);
    } catch (error) {
      console.error('Error sending live notification:', error);
    }
  }

  getLiveStatus() {
    return {
      isLive: this.isLive,
      streamId: this.currentStreamId,
      streamUrl: this.currentStreamId ? `https://www.youtube.com/watch?v=${this.currentStreamId}` : null,
    };
  }
}
