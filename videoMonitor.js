import { fetchRSSFeed } from './youtube.js';
import { formatCustomMessage, createVideoEmbed } from './messages.js';
import { config } from './config.js';

export class VideoMonitor {
  constructor(client) {
    this.client = client;
    this.lastVideoId = null;
    this.logChannel = null;
  }

  async initialize() {
    try {
      this.logChannel = await this.client.channels.fetch(config.discord.logChannelId);
      
      const videos = await fetchRSSFeed(config.youtube.channelId);
      if (videos && videos.length > 0) {
        this.lastVideoId = videos[0].id;
        console.log(`Initialized with latest video: ${videos[0].title}`);
      }
      
      console.log('Video monitor initialized successfully');
    } catch (error) {
      console.error('Error initializing video monitor:', error);
    }
  }

  async checkForNewVideos() {
    try {
      const videos = await fetchRSSFeed(config.youtube.channelId);
      
      if (!videos || videos.length === 0) {
        return null;
      }

      const latestVideo = videos[0];

      if (this.lastVideoId && latestVideo.id !== this.lastVideoId) {
        console.log(`🎬 New video detected: ${latestVideo.title}`);
        await this.sendNotification(latestVideo);
        this.lastVideoId = latestVideo.id;
        return latestVideo;
      } else if (!this.lastVideoId) {
        this.lastVideoId = latestVideo.id;
      }

      return null;
    } catch (error) {
      console.error('Error checking for new videos:', error);
      return null;
    }
  }

  async sendNotification(video) {
    try {
      if (!this.logChannel) {
        console.error('Log channel not found');
        return;
      }

      const customMessage = formatCustomMessage(config.messages.newVideoTemplate, {
        title: video.title,
        link: video.link,
        channel: video.channelName,
      });

      const embed = createVideoEmbed(video);

      await this.logChannel.send({
        content: customMessage,
        embeds: [embed],
      });

      console.log(`✅ Notification sent for: ${video.title}`);
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  getLatestVideo() {
    return this.lastVideoId;
  }

  resetHistory() {
    this.lastVideoId = null;
    console.log('Video notification history has been reset');
  }
}
