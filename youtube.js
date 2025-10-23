import fetch from 'node-fetch';
import { XMLParser } from 'fast-xml-parser';
import * as cheerio from 'cheerio';

const parser = new XMLParser();

export async function fetchRSSFeed(channelId) {
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    const response = await fetch(rssUrl);
    
    if (!response.ok) {
      throw new Error(`RSS fetch failed: ${response.status}`);
    }

    const xml = await response.text();
    const data = parser.parse(xml);

    if (!data.feed || !data.feed.entry) {
      return null;
    }

    const entries = Array.isArray(data.feed.entry) ? data.feed.entry : [data.feed.entry];
    
    return entries.map(entry => ({
      id: entry['yt:videoId'],
      title: entry.title,
      link: entry.link['@_href'],
      published: new Date(entry.published),
      channelName: entry.author?.name || 'Unknown',
    }));
  } catch (error) {
    console.error('Error fetching RSS feed:', error);
    return null;
  }
}

export async function scrapeChannelStats(channelId) {
  console.log('\n🔍 [DEBUG] Starting stats scrape for channel:', channelId);
  
  try {
    const channelUrl = `https://www.youtube.com/channel/${channelId}/about`;
    console.log('📡 [DEBUG] Fetching URL:', channelUrl);
    
    const response = await fetch(channelUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });

    if (!response.ok) {
      console.error('❌ [DEBUG] HTTP Error:', response.status, response.statusText);
      throw new Error(`Failed to fetch channel page: ${response.status}`);
    }

    console.log('✅ [DEBUG] Page fetched successfully');
    const html = await response.text();
    console.log('📄 [DEBUG] HTML length:', html.length, 'characters');
    
    const $ = cheerio.load(html);

    let subscribers = 'N/A';
    let views = 'N/A';
    let channelName = 'Unknown';

    const scriptTags = $('script');
    console.log('📜 [DEBUG] Found', scriptTags.length, 'script tags');

    let foundYtInitialData = false;
    let foundSubscriberText = false;
    let foundViewText = false;

    scriptTags.each((i, elem) => {
      const scriptContent = $(elem).html();
      if (!scriptContent) return;

      if (scriptContent.includes('var ytInitialData')) {
        foundYtInitialData = true;
        console.log('🎯 [DEBUG] Found ytInitialData in script tag', i);
        
        try {
          const jsonMatch = scriptContent.match(/var ytInitialData = ({.*?});/s);
          if (jsonMatch) {
            console.log('✅ [DEBUG] Successfully extracted ytInitialData JSON');
            const data = JSON.parse(jsonMatch[1]);
            
            console.log('🔎 [DEBUG] Checking header for channel info...');
            let header = data?.header?.c4TabbedHeaderRenderer;
            let headerType = 'c4TabbedHeaderRenderer';
            
            if (!header) {
              header = data?.header?.pageHeaderRenderer;
              headerType = 'pageHeaderRenderer';
            }
            
            if (header) {
              console.log('✅ [DEBUG] Found', headerType);
              
              if (headerType === 'pageHeaderRenderer') {
                console.log('🔎 [DEBUG] Checking pageHeaderRenderer.content.pageHeaderViewModel...');
                const viewModel = header?.content?.pageHeaderViewModel;
                
                if (viewModel) {
                  console.log('✅ [DEBUG] Found pageHeaderViewModel');
                  
                  if (viewModel.title?.dynamicTextViewModel?.text?.content) {
                    channelName = viewModel.title.dynamicTextViewModel.text.content;
                    console.log('✅ [DEBUG] Extracted channel name:', channelName);
                  }
                  
                  if (viewModel.metadata?.contentMetadataViewModel?.metadataRows) {
                    const metadataRows = viewModel.metadata.contentMetadataViewModel.metadataRows;
                    console.log('✅ [DEBUG] Found', metadataRows.length, 'metadata rows');
                    
                    for (const row of metadataRows) {
                      const parts = row?.metadataParts;
                      if (parts) {
                        for (const part of parts) {
                          const text = part?.text?.content;
                          if (text) {
                            console.log('🔎 [DEBUG] Found metadata text:', text);
                            if (text.includes('subscriber') || text.match(/\d+K?\s*subscriber/i)) {
                              subscribers = text.replace(' subscribers', '').replace(' subscriber', '');
                              console.log('✅ [DEBUG] Extracted subscribers from pageHeader metadata:', subscribers);
                            }
                          }
                        }
                      }
                    }
                  }
                }
              } else {
                if (header.subscriberCountText?.simpleText) {
                  subscribers = header.subscriberCountText.simpleText;
                  console.log('✅ [DEBUG] Extracted subscribers from header:', subscribers);
                } else if (header.subscriberCountText) {
                  console.log('⚠️  [DEBUG] subscriberCountText exists but no simpleText:', JSON.stringify(header.subscriberCountText));
                } else {
                  console.log('⚠️  [DEBUG] No subscriberCountText in header');
                }
                
                if (header.title) {
                  channelName = header.title;
                  console.log('✅ [DEBUG] Extracted channel name:', channelName);
                }
              }
            } else {
              console.log('❌ [DEBUG] No header renderer found');
              console.log('📋 [DEBUG] Available header keys:', Object.keys(data?.header || {}));
            }

            console.log('🔎 [DEBUG] Checking onResponseReceivedEndpoints for views...');
            const aboutTab = data?.onResponseReceivedEndpoints?.[0]?.appendContinuationItemsAction?.continuationItems?.[0]?.aboutChannelRenderer;
            if (aboutTab) {
              console.log('✅ [DEBUG] Found aboutChannelRenderer');
              if (aboutTab.metadata?.aboutChannelViewModel?.viewCountText) {
                views = aboutTab.metadata.aboutChannelViewModel.viewCountText.replace(' views', '');
                console.log('✅ [DEBUG] Extracted views from aboutTab:', views);
              }
            } else {
              console.log('❌ [DEBUG] aboutChannelRenderer not found');
            }

            console.log('🔎 [DEBUG] Checking tabs for additional data...');
            const tabs = data?.contents?.twoColumnBrowseResultsRenderer?.tabs;
            if (tabs) {
              console.log('✅ [DEBUG] Found', tabs.length, 'tabs');
              for (const tab of tabs) {
                const aboutRenderer = tab?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.channelAboutFullMetadataRenderer;
                if (aboutRenderer) {
                  console.log('✅ [DEBUG] Found channelAboutFullMetadataRenderer');
                  if (aboutRenderer.viewCountText?.simpleText) {
                    views = aboutRenderer.viewCountText.simpleText.replace(' views', '');
                    console.log('✅ [DEBUG] Extracted views from aboutRenderer:', views);
                  }
                  if (aboutRenderer.subscriberCountText?.simpleText) {
                    if (subscribers === 'N/A') {
                      subscribers = aboutRenderer.subscriberCountText.simpleText;
                      console.log('✅ [DEBUG] Extracted subscribers from aboutRenderer:', subscribers);
                    }
                  }
                }
              }
            } else {
              console.log('❌ [DEBUG] No tabs found');
            }
          }
        } catch (e) {
          console.error('❌ [DEBUG] Error parsing ytInitialData:', e.message);
        }
      }

      if (subscribers === 'N/A' && scriptContent.includes('subscriberCountText')) {
        foundSubscriberText = true;
        console.log('🔎 [DEBUG] Found subscriberCountText string in script', i);
        try {
          const match = scriptContent.match(/"subscriberCountText":\s*\{\s*"simpleText"\s*:\s*"([^"]+)"\s*\}/);
          if (match) {
            subscribers = match[1];
            console.log('✅ [DEBUG] Extracted subscribers via regex:', subscribers);
          }
        } catch (e) {
          console.error('❌ [DEBUG] Regex extraction failed:', e.message);
        }
      }

      if (views === 'N/A' && scriptContent.includes('viewCountText')) {
        foundViewText = true;
        console.log('🔎 [DEBUG] Found viewCountText string in script', i);
        try {
          const match = scriptContent.match(/"viewCountText":\s*\{\s*"simpleText"\s*:\s*"([^"]+)"\s*\}/);
          if (match) {
            views = match[1].replace(' views', '');
            console.log('✅ [DEBUG] Extracted views via regex:', views);
          }
        } catch (e) {
          console.error('❌ [DEBUG] Regex extraction failed:', e.message);
        }
      }

      if (channelName === 'Unknown' && scriptContent.includes('"channelMetadataRenderer"')) {
        try {
          const match = scriptContent.match(/"channelMetadataRenderer":\s*\{[^}]*"title"\s*:\s*"([^"]+)"/);
          if (match) {
            channelName = match[1];
            console.log('✅ [DEBUG] Extracted channel name via regex:', channelName);
          }
        } catch (e) {}
      }
    });

    console.log('\n📊 [DEBUG] Scraping summary:');
    console.log('  - Found ytInitialData:', foundYtInitialData);
    console.log('  - Found subscriberCountText:', foundSubscriberText);
    console.log('  - Found viewCountText:', foundViewText);
    console.log('  - Final subscribers:', subscribers);
    console.log('  - Final views:', views);
    console.log('  - Final channel name:', channelName);
    console.log('');

    return {
      subscribers,
      views,
      channelName,
      watchHours: 'N/A',
    };
  } catch (error) {
    console.error('❌ [DEBUG] Error scraping channel stats:', error);
    return {
      subscribers: 'N/A',
      views: 'N/A',
      channelName: 'Unknown',
      watchHours: 'N/A',
    };
  }
}

export function formatNumber(num) {
  if (typeof num === 'string') return num;
  
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}
