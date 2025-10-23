import { SlashCommandBuilder } from 'discord.js';
import { config } from './config.js';

export const data = new SlashCommandBuilder()
  .setName('reset')
  .setDescription('Reset notification history (Admin only)');

export async function execute(interaction, videoMonitor) {
  if (!config.admins.includes(interaction.user.id)) {
    await interaction.reply({
      content: '❌ This command is only available to administrators.',
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    videoMonitor.resetHistory();
    await interaction.editReply('✅ Notification history has been reset. The bot will now notify about all videos again.');
  } catch (error) {
    console.error('Error executing reset command:', error);
    await interaction.editReply('An error occurred while resetting the history.');
  }
}
