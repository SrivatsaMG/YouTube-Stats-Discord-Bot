export function formatCustomMessage(template, data) {
  return template
    .replace(/{title}/g, data.title)
    .replace(/{link}/g, data.link)
    .replace(/{channel}/g, data.channel);
}

export function createVideoEmbed(video) {
  return {
    color: 0xFF0000,
    title: video.title,
    url: video.link,
    author: {
      name: video.channelName,
      icon_url: 'https://www.youtube.com/s/desktop/f506bd45/img/favicon_32.png',
    },
    thumbnail: {
      url: `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`,
    },
    timestamp: video.published.toISOString(),
    footer: {
      text: 'YouTube',
      icon_url: 'https://www.youtube.com/s/desktop/f506bd45/img/favicon_32.png',
    },
  };
}

export function createStatsEmbed(stats, latestVideo) {
  const embed = {
    color: 0xFF0000,
    title: `📊 ${stats.channelName} Statistics`,
    fields: [
      {
        name: '🎯 Subscribers',
        value: stats.subscribers,
        inline: true,
      },
      {
        name: '👁️ Total Views',
        value: stats.views,
        inline: true,
      },
      {
        name: '⌛ Watch Hours',
        value: stats.watchHours,
        inline: true,
      },
    ],
    timestamp: new Date().toISOString(),
    footer: {
      text: 'YouTube Stats',
      icon_url: 'https://www.youtube.com/s/desktop/f506bd45/img/favicon_32.png',
    },
  };

  if (latestVideo) {
    embed.fields.push({
      name: '🎬 Latest Video',
      value: `[${latestVideo.title}](${latestVideo.link})`,
      inline: false,
    });
  }

  return embed;
}
