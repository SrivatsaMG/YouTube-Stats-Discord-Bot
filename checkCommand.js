import { SlashCommandBuilder } from 'discord.js';
import { config } from './config.js';

export const data = new SlashCommandBuilder()
  .setName('check')
  .setDescription('Manually check for new videos and live streams (Admin only)');

export async function execute(interaction, statsManager, videoMonitor, liveStreamMonitor) {
  if (!config.admins.includes(interaction.user.id)) {
    await interaction.reply({
      content: '❌ This command is only available to administrators.',
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply();

  try {
    console.log(`Manual check triggered by ${interaction.user.tag}`);

    const statsPromise = statsManager.updateStats();
    const videoPromise = videoMonitor.checkForNewVideos();
    const livePromise = liveStreamMonitor.checkIfLive();

    const [stats, newVideo] = await Promise.all([statsPromise, videoPromise, livePromise]);

    let response = '✅ Manual check completed!\n\n';
    
    if (stats) {
      response += `📊 Stats updated:\n`;
      response += `- Subscribers: ${stats.subscribers}\n`;
      response += `- Views: ${stats.views}\n\n`;
    }

    const liveStatus = liveStreamMonitor.getLiveStatus();
    if (liveStatus.isLive) {
      response += `🔴 Channel is LIVE!\n${liveStatus.streamUrl}\n\n`;
    } else {
      response += `📺 Channel is not live\n\n`;
    }

    if (newVideo) {
      response += `🎬 New video detected and posted: ${newVideo.title}`;
    } else {
      response += `📹 No new videos found`;
    }

    await interaction.editReply(response);
  } catch (error) {
    console.error('Error executing check command:', error);
    await interaction.editReply('An error occurred while performing the check.');
  }
}
