import { SlashCommandBuilder } from 'discord.js';
import { createStatsEmbed } from './messages.js';
import { fetchRSSFeed } from './youtube.js';

export const data = new SlashCommandBuilder()
  .setName('stats')
  .setDescription('Display current YouTube channel statistics');

export async function execute(interaction, statsManager, liveStreamMonitor) {
  await interaction.deferReply();

  try {
    const stats = statsManager.getLastStats();
    
    if (!stats) {
      await interaction.editReply('Stats are not available yet. Please try again in a moment.');
      return;
    }

    const videos = await fetchRSSFeed(interaction.client.config.youtube.channelId);
    const latestVideo = videos && videos.length > 0 ? videos[0] : null;

    const embed = createStatsEmbed(stats, latestVideo);

    const liveStatus = liveStreamMonitor.getLiveStatus();
    if (liveStatus.isLive) {
      embed.fields.unshift({
        name: '🔴 Currently Live',
        value: `[Watch Stream](${liveStatus.streamUrl})`,
        inline: false,
      });
    }

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error executing stats command:', error);
    await interaction.editReply('An error occurred while fetching stats.');
  }
}
