import { SlashCommandBuilder } from 'discord.js';
import { config } from './config.js';

export const data = new SlashCommandBuilder()
  .setName('status')
  .setDescription('Display bot configuration and status (Admin only)');

export async function execute(interaction, liveStreamMonitor) {
  if (!config.admins.includes(interaction.user.id)) {
    await interaction.reply({
      content: '❌ This command is only available to administrators.',
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const liveStatus = liveStreamMonitor.getLiveStatus();
    
    const embed = {
      color: 0x9b59b6,
      title: '🔧 Bot Status & Configuration',
      fields: [
        {
          name: 'YouTube Channel ID',
          value: config.youtube.channelId || 'Not configured',
          inline: false,
        },
        {
          name: 'Log Channel ID',
          value: config.discord.logChannelId || 'Not configured',
          inline: false,
        },
        {
          name: 'Update Interval',
          value: `${config.updateInterval / 1000} seconds`,
          inline: true,
        },
        {
          name: 'Currently Live',
          value: liveStatus.isLive ? `Yes - ${liveStatus.streamUrl}` : 'No',
          inline: false,
        },
        {
          name: 'Admin Users',
          value: config.admins.length > 0 ? `${config.admins.length} admin(s)` : 'None configured',
          inline: true,
        },
      ],
      timestamp: new Date().toISOString(),
    };

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Error executing status command:', error);
    await interaction.editReply('An error occurred while fetching status.');
  }
}
