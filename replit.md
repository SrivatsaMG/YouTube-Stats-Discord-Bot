# YouTube Discord Notification Bot

## Overview
A professional Discord bot that monitors YouTube channels for new uploads and displays live statistics in voice channels. **No YouTube API key required** - uses RSS feeds and web scraping instead.

## Key Features

### 🎯 Core Functionality
- **New Video Notifications** - Instant alerts with rich embeds when videos are uploaded
- **Live Voice Channel Stats** - Auto-updating voice channels showing subscribers, views, and watch hours
- **Latest Video Tracking** - /stats command shows the most recent upload
- **Anti-Spam Protection** - Tracks sent notifications to prevent duplicates
- **Custom Message Templates** - Personalize notification messages with placeholders
- **Admin Commands** - Restricted commands for server administrators

### 💬 Slash Commands
- `/stats` - Display current YouTube channel statistics and latest video (Public)
- `/forcecheck` - Manually trigger immediate RSS and stats update (Admin only)

### 🔧 Technical Features
- ES Modules (import/export)
- Discord.js v14 with slash commands
- Auto-creating voice channels for stats
- Web scraping for channel statistics
- RSS feed parsing for video monitoring
- No API key or quota limits

## Setup Requirements

### Required Environment Variables
The following **must** be provided:

1. **DISCORD_BOT_TOKEN** - Your Discord bot token
   - Get from Discord Developer Portal
   - Must have Message Content Intent enabled

2. **DISCORD_GUILD_ID** - Your Discord server ID
   - Enable Developer Mode in Discord
   - Right-click server → Copy Server ID

3. **YOUTUBE_CHANNEL_ID** - YouTube channel to monitor
   - Format: UC... (e.g., UC1234567890)
   - Find in channel URL or page source

4. **LOG_CHANNEL_ID** - Discord channel for video notifications
   - Right-click channel → Copy Channel ID

5. **ADMIN_USER_IDS** - Discord user IDs who can use admin commands
   - Comma-separated for multiple admins
   - Right-click username → Copy User ID

### Optional Environment Variables
The bot will create these automatically if not provided:

- **STATS_CATEGORY_ID** - Category containing stats voice channels
- **SUBS_VOICE_CHANNEL_ID** - Voice channel for subscriber count
- **VIEWS_VOICE_CHANNEL_ID** - Voice channel for view count
- **WATCH_HOURS_VOICE_CHANNEL_ID** - Voice channel for watch hours
- **NEW_VIDEO_MESSAGE** - Custom notification template (default: `📢 New drop! ▶ {title} → {link}`)
- **UPDATE_INTERVAL** - Check interval in seconds (default: 30)

## How It Works

### First Run
1. Bot connects to Discord
2. Registers slash commands for the server
3. Creates voice channel stats category and channels (if not exist)
4. Initializes video monitor with latest video from RSS feed
5. Starts periodic checks every 30 seconds (configurable)

### Video Monitoring
- Fetches YouTube RSS feed (`youtube.com/feeds/videos.xml`)
- Compares latest video ID with stored ID
- If new video detected:
  - Sends custom message with embed to log channel
  - Updates stored video ID
  - Prevents duplicate notifications

### Stats Updates
- Scrapes YouTube channel /about page for stats
- Extracts subscriber count and view count from page data
- Updates voice channel names with latest numbers
- Runs every 30 seconds alongside video checks

### Voice Channel Stats
Auto-creates three voice channels:
- `🎯 Subs: [count]` - Real-time subscriber count
- `👁️ Views: [count]` - Total channel views
- `⌛ Watch: [hours]` - Watch hours (usually N/A from scraping)

Users cannot join these channels (Connect permission denied).

## Commands

### `/stats` (Public)
Displays an embed with:
- Channel name
- Current subscriber count
- Total views
- Watch hours
- Latest uploaded video with clickable link

### `/forcecheck` (Admin Only)
- Checks for new videos immediately
- Updates stats immediately
- Shows results in ephemeral message
- Only works for users in ADMIN_USER_IDS

## Project Structure

All files in main directory as requested:

```
/
├── index.js                  # Entry point (imports bot.js)
├── bot.js                    # Main bot logic, event handlers, command registration
├── config.js                 # Configuration loading and validation
├── youtube.js                # RSS feed parsing and web scraping functions
├── videoMonitor.js           # Video detection and notification class
├── statsManager.js           # Voice channel stats management class
├── messages.js               # Message formatting and embed builders
├── statsCommand.js           # /stats slash command implementation
├── forcecheckCommand.js      # /forcecheck slash command implementation
├── package.json              # Dependencies and scripts (type: "module")
├── .env.example              # Template for environment variables
├── .gitignore                # Git ignore rules
├── README.md                 # User documentation
└── replit.md                 # Project documentation (this file)
```

## Recent Changes
- Rebuilt with ES modules (import/export)
- Added slash commands instead of prefix commands
- Implemented voice channel stats with auto-creation
- Added admin-only commands with user ID verification
- Custom message templates with placeholders
- Web scraping for channel stats (no API key)
- RSS feed monitoring for videos
- All files organized in main directory

## Technical Implementation

### ES Modules
- `package.json` has `"type": "module"`
- All files use `import`/`export` syntax
- Node.js 20 for native ES module support

### Discord.js v14
- Uses slash commands (application commands)
- REST API for command registration
- Intents: Guilds, GuildVoiceStates
- Voice channel management with permissions

### YouTube Integration
- **RSS Feed**: `https://www.youtube.com/feeds/videos.xml?channel_id={channelId}`
  - Returns last 15 videos
  - Includes video ID, title, link, published date
  - No authentication required
  
- **Web Scraping**: Parses `/channel/{channelId}/about` page
  - Extracts ytInitialData JSON from script tags
  - Finds subscriber count and view count
  - Handles multiple YouTube page layouts

### Admin System
- Checks `interaction.user.id` against `config.admins` array
- Returns ephemeral error if not authorized
- Comma-separated IDs in ADMIN_USER_IDS env var

### Custom Messages
- Template string with placeholders: `{title}`, `{link}`, `{channel}`
- Replaced at runtime with actual video data
- Sent alongside rich embed

## Error Handling
- Validates required env vars on startup
- Graceful degradation if voice channels fail to create
- Console logging for all operations
- Try/catch blocks for all async operations
- Unhandled promise rejection handler

## Performance
- Parallel execution of stats and video checks
- Efficient RSS parsing with fast-xml-parser
- Cheerio for lightweight HTML parsing
- Configurable update interval to manage load

## User Preferences
- All files in main directory (as requested)
- No YouTube API key (as requested)
- Admin commands with permission checks (as requested)
- All features from original bot preserved

## Deployment Notes
- Bot must stay running to monitor for videos
- Voice channel updates require "Manage Channels" permission
- Slash commands registered per-guild (faster than global)
- Stats channels persist across bot restarts

## Future Enhancements
- Support for monitoring multiple YouTube channels
- Database storage instead of in-memory tracking
- Webhook integration for external notifications
- More detailed video analytics
- Schedule-based checking instead of interval
- Live stream detection and notifications
