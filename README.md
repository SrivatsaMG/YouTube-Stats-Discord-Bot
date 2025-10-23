# YouTube Discord Notification Bot

A powerful Discord bot that monitors YouTube channels for live streams and new videos, displaying real-time statistics **without requiring a YouTube API key**.

## 🌟 Features

### Core Features
- 🔴 **Live Stream Detection** - Checks every minute and sends notifications with links
- 📹 **New Video Notifications** - Monitors RSS feed every 30 seconds for uploads
- 📊 **Live Voice Channel Stats** - Real-time subscriber, view, and watch hour counters
- 🎬 **Latest Video Tracking** - Shows the most recent upload in stats
- 🚫 **Anti-Spam Protection** - Each video/stream notified only once
- 🎮 **Bot Status Updates** - Shows "Streaming" when channel goes live
- 📝 **Custom Message Templates** - Personalize notification messages
- 🔒 **Admin-Only Commands** - Special commands restricted to administrators

### Slash Commands

**Everyone Can Use:**
- `/stats` - Display channel statistics, latest video, and live status
- `/help` - Show all available commands

**Administrators Only:**
- `/check` - Manually check for new videos and live streams right now
- `/reset` - Clear notification history (will resend all videos)
- `/status` - Show bot configuration and current status

### No API Key Required!
This bot uses YouTube RSS feeds and web scraping, so you don't need a YouTube API key. Just provide the channel ID!

## 📦 Setup

### 1. Discord Bot Setup
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to "Bot" section and create a bot
4. Copy the bot token
5. Enable "Presence Intent" and "Server Members Intent"
6. Go to OAuth2 > URL Generator
7. Select scopes: `bot`, `applications.commands`
8. Select bot permissions: 
   - Send Messages
   - Embed Links  
   - Read Messages/View Channels
   - Manage Channels (for voice channel stats)
9. Use the generated URL to invite the bot to your server

### 2. Get Required IDs

#### YouTube Channel ID
Visit the YouTube channel and look at the URL:
- `youtube.com/channel/UC123...` → Channel ID is `UC123...`
- If using custom URL like `/@username`, view page source and search for "channelId"

#### Discord Server (Guild) ID
1. Enable Developer Mode (User Settings > Advanced > Developer Mode)
2. Right-click your server icon
3. Click "Copy Server ID"

#### Log Channel ID
1. Right-click the channel where you want video notifications
2. Click "Copy Channel ID"

#### Your User ID (for admin commands)
1. Right-click your username
2. Click "Copy User ID"

### 3. Configure Environment Variables

You need to provide these in Replit Secrets:
- `DISCORD_BOT_TOKEN` - Your Discord bot token
- `DISCORD_GUILD_ID` - Your Discord server ID
- `YOUTUBE_CHANNEL_ID` - YouTube channel to monitor
- `LOG_CHANNEL_ID` - Discord channel for video notifications
- `ADMIN_USER_IDS` - Your Discord user ID (comma-separated for multiple admins)

Optional (bot will create these automatically):
- `STATS_CATEGORY_ID` - Category for stats voice channels
- `SUBS_VOICE_CHANNEL_ID` - Subscribers voice channel
- `VIEWS_VOICE_CHANNEL_ID` - Views voice channel  
- `WATCH_HOURS_VOICE_CHANNEL_ID` - Watch hours voice channel
- `NEW_VIDEO_MESSAGE` - Custom message template (default: `📢 New drop! ▶ {title} → {link}`)
- `UPDATE_INTERVAL` - How often to check in seconds (default: 30)

## 🎮 How It Works

### Auto-Creating Voice Channels
When the bot first starts, it will automatically create:
- A "📊 YouTube Stats" category
- Three voice channels showing live stats:
  - 🎯 Subs: [count]
  - 👁️ Views: [count]
  - ⌛ Watch: [hours]

The bot will print the channel IDs in the console. You can optionally add them to your environment variables to prevent recreation.

### Live Stream Detection
- Checks YouTube channel every 60 seconds for live streams
- When stream detected, sends notification to log channel
- Updates bot status to "Streaming" with stream title
- Includes stream link in notification

### Video Monitoring
- Checks YouTube RSS feed every 30 seconds (configurable)
- When a new video is detected, sends a notification to your log channel
- Includes custom message and rich embed with thumbnail
- Tracks videos to prevent duplicate notifications

### Stats Updates
- Scrapes YouTube channel page for subscriber/view counts
- Updates voice channel names every 30 seconds (configurable)
- No API quotas or rate limits!

## 📝 Commands

### `/stats`
Shows current YouTube channel statistics including:
- Live stream status (if currently streaming)
- Subscriber count
- Total views
- Watch hours (if available)
- Latest uploaded video with link

**Available to:** Everyone

### `/help`
Shows all available commands with descriptions.

**Available to:** Everyone

### `/check` (Admin Only)
Manually triggers an immediate check for:
- Live streams
- New videos in RSS feed
- Updated channel statistics

**Available to:** Administrators only (configured via `ADMIN_USER_IDS`)

### `/reset` (Admin Only)
Resets the video notification history. After reset, the bot will send notifications for all videos again (useful if you want to re-notify about old videos).

**Available to:** Administrators only

### `/status` (Admin Only)
Shows bot configuration including:
- YouTube channel ID
- Log channel ID
- Update interval
- Current live stream status
- Number of admin users

**Available to:** Administrators only

## 🎨 Custom Message Templates

Edit the `NEW_VIDEO_MESSAGE` environment variable to customize notifications.

Available placeholders:
- `{title}` - Video title
- `{link}` - Video URL
- `{channel}` - Channel name

Example:
```
NEW_VIDEO_MESSAGE=🎉 NEW VIDEO! {title} - Watch here: {link}
```

## 📁 File Structure

All files are in the main directory:
- `index.js` - Entry point
- `bot.js` - Main bot logic and event handlers
- `config.js` - Configuration and validation
- `youtube.js` - RSS feed parsing and web scraping
- `videoMonitor.js` - Video detection and notifications
- `liveStreamMonitor.js` - Live stream detection and notifications
- `statsManager.js` - Voice channel stats management
- `messages.js` - Message formatting and embeds
- `statsCommand.js` - /stats command
- `checkCommand.js` - /check command
- `resetCommand.js` - /reset command
- `statusCommand.js` - /status command
- `helpCommand.js` - /help command

## 🔧 Technical Details

- Uses Discord.js v14
- ES Modules (import/export)
- Slash commands for modern Discord UX
- Web scraping for stats (no API key needed)
- RSS feed for video monitoring
- Voice channels auto-update with latest stats
- Live stream detection every 60 seconds
- Video checks every 30 seconds

## ⚠️ Important Notes

- The bot needs "Manage Channels" permission to create and update voice channels
- Stats voice channels are created once and reused
- Make sure Developer Mode is enabled in Discord to copy IDs
- Admin commands only work for users listed in `ADMIN_USER_IDS`

## 🐛 Troubleshooting

**Bot won't start:**
- Check that all required environment variables are set
- Verify Discord bot token is correct
- Ensure Guild ID is correct

**Voice channels not updating:**
- Bot needs "Manage Channels" permission
- Check console for error messages
- Verify YouTube channel ID is correct

**Video notifications not working:**
- Check LOG_CHANNEL_ID is correct
- Verify bot has "Send Messages" permission in that channel
- Check console logs for RSS feed errors

**Live stream detection not working:**
- Make sure YouTube channel ID is correct
- Check console logs for errors
- Verify bot has internet access

**Slash commands not showing:**
- Make sure bot has `applications.commands` scope
- Wait a few minutes for Discord to sync
- Try kicking and re-inviting the bot with correct permissions

## 📄 License

ISC License - Feel free to use and modify!
