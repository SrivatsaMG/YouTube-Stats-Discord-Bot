import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('help')
  .setDescription('Show all available commands');

export async function execute(interaction) {
  const embed = {
    color: 0xffcc00,
    title: '🤖 Bot Commands',
    description: 'Available commands for the YouTube Notification Bot',
    fields: [
      {
        name: '📊 /stats',
        value: 'Display YouTube channel statistics, latest video, and live status',
        inline: false,
      },
      {
        name: '❓ /help',
        value: 'Show this help message',
        inline: false,
      },
      {
        name: '🔍 /check (Admin)',
        value: 'Manually check for new videos and live streams right now',
        inline: false,
      },
      {
        name: '🔄 /reset (Admin)',
        value: 'Reset notification history (will resend all videos)',
        inline: false,
      },
      {
        name: '⚙️ /status (Admin)',
        value: 'Show bot configuration and current status',
        inline: false,
      },
    ],
    footer: {
      text: 'Admin commands require administrator privileges',
    },
    timestamp: new Date().toISOString(),
  };

  await interaction.reply({ embeds: [embed] });
}
