import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import https from 'node:https'
import http from 'node:http'
import { URL } from 'node:url'

function fetchHttpUrl(targetUrl: string, depth = 0): Promise<{ statusCode?: number; data: string }> {
  if (depth > 5) return Promise.reject(new Error('Too many redirects'));
  return new Promise((resolve, reject) => {
    const isHttps = targetUrl.startsWith('https:');
    const client = isHttps ? https : http;
    const req = client.get(
      targetUrl,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+478; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg;'
        }
      },
      (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const nextUrl = res.headers.location.startsWith('http')
            ? res.headers.location
            : new URL(res.headers.location, targetUrl).href;
          return resolve(fetchHttpUrl(nextUrl, depth + 1));
        }
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve({ statusCode: res.statusCode, data }));
      }
    );
    req.on('error', reject);
    req.setTimeout(12000, () => {
      req.destroy();
      reject(new Error('Request timed out'));
    });
  });
}

function youtubeMcpServerPlugin(): Plugin {
  return {
    name: 'vite-plugin-youtube-mcp',
    configureServer(server) {
      server.middlewares.use('/api/mcp/youtube/inspect-channel', async (req, res) => {
        const parsedUrl = new URL(req.url || '', `http://${req.headers.host}`);
        const channelQuery = parsedUrl.searchParams.get('channel') || '';
        const apiKey = parsedUrl.searchParams.get('apiKey') || '';

        if (!channelQuery.trim()) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing channel parameter' }));
          return;
        }

        try {
          let cleaned = channelQuery.trim();
          cleaned = cleaned.replace(/^https?:\/\/(www\.)?youtube\.com\//i, '');
          cleaned = cleaned.replace(/^(c\/|user\/|channel\/)/i, '');
          if (!cleaned.startsWith('@') && !cleaned.startsWith('UC')) {
            cleaned = '@' + cleaned;
          }

          // If an API key is provided, try YouTube Data API v3 first
          if (apiKey && apiKey.length > 20) {
            try {
              const isChannelId = cleaned.startsWith('UC') && cleaned.length === 24;
              const apiEndpoint = isChannelId
                ? `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${cleaned}&key=${apiKey}`
                : `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=${encodeURIComponent(
                    cleaned
                  )}&key=${apiKey}`;

              const { data: apiDataStr } = await fetchHttpUrl(apiEndpoint);
              const apiJson = JSON.parse(apiDataStr);
              if (apiJson.items && apiJson.items.length > 0) {
                const item = apiJson.items[0];
                const subCount = item.statistics?.subscriberCount;
                const formattedSubs = subCount
                  ? Number(subCount) >= 1000000
                    ? `${(Number(subCount) / 1000000).toFixed(1)}M subscribers`
                    : Number(subCount) >= 1000
                    ? `${(Number(subCount) / 1000).toFixed(1)}K subscribers`
                    : `${subCount} subscribers`
                  : '0 subscribers';

                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.end(
                  JSON.stringify({
                    status: 'success',
                    source: 'youtube_data_api_v3',
                    channel: {
                      channelId: item.id,
                      channelName: item.snippet?.title,
                      handle: cleaned,
                      avatarUrl:
                        item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url,
                      subscribers: formattedSubs,
                      videoCount: item.statistics?.videoCount ? `${item.statistics.videoCount} videos` : '0 videos',
                      description: item.snippet?.description || '',
                      isVerified: true
                    }
                  })
                );
                return;
              }
            } catch (apiErr) {
              console.warn('[Vite MCP] YouTube Data API failed, falling back to live page resolver:', apiErr);
            }
          }

          // Fetch YouTube live channel page and parse authentic metadata
          const targetUrl = cleaned.startsWith('UC')
            ? `https://www.youtube.com/channel/${cleaned}`
            : `https://www.youtube.com/${cleaned}`;

          const { data } = await fetchHttpUrl(targetUrl);

          let ytInitialData: any = null;
          const match =
            data.match(/ytInitialData\s*=\s*({.+?});/s) ||
            data.match(/var ytInitialData = ({.*?});<\/script>/s);
          if (match) {
            try {
              ytInitialData = JSON.parse(match[1]);
            } catch (e) {
              console.warn('[Vite MCP] JSON parse warning:', e);
            }
          }

          let subscribers = '';
          let videoCount = '';
          let channelName = '';
          let channelId = '';
          let avatarUrl = '';
          let description = '';

          if (ytInitialData) {
            const meta = ytInitialData.metadata?.channelMetadataRenderer || {};
            channelName = meta.title || '';
            channelId = meta.externalId || '';
            description = meta.description || '';
            avatarUrl = meta.avatar?.thumbnails?.[0]?.url || '';

            const phr = ytInitialData.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
            const rows = phr?.metadata?.contentMetadataViewModel?.metadataRows || [];
            for (const row of rows) {
              for (const part of row.metadataParts || []) {
                const text = part.text?.content || part.accessibilityLabel || '';
                if (/subscribers?/i.test(text)) {
                  subscribers = text;
                } else if (/videos?/i.test(text)) {
                  videoCount = text;
                }
              }
            }
          }

          // Regex fallbacks on raw HTML
          if (!channelName) {
            const m = data.match(/<meta property="og:title" content="([^"]+)"/);
            if (m) channelName = m[1];
          }
          if (!avatarUrl) {
            const m = data.match(/<meta property="og:image" content="([^"]+)"/);
            if (m) avatarUrl = m[1];
          }
          if (!description) {
            const m = data.match(/<meta property="og:description" content="([^"]+)"/);
            if (m) description = m[1];
          }
          if (!channelId) {
            const m = data.match(/"channelId":"(UC[a-zA-Z0-9_-]{22})"/);
            if (m) channelId = m[1];
          }
          if (!subscribers) {
            const m = data.match(/"([^"]*subscribers?)"/i);
            if (m) subscribers = m[1];
          }
          if (!videoCount) {
            const m = data.match(/"([^"]*videos?)"/i);
            if (m) videoCount = m[1];
          }

          if (!channelName && !channelId) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                status: 'error',
                message: `Channel ${cleaned} was not found on YouTube. Please verify the handle or URL.`
              })
            );
            return;
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              status: 'success',
              source: 'live_youtube_inspection',
              channel: {
                channelId: channelId || `UC_unresolved_${Date.now()}`,
                channelName: channelName || cleaned.replace('@', ''),
                handle: cleaned.startsWith('@') ? cleaned : `@${cleaned}`,
                avatarUrl:
                  avatarUrl ||
                  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
                subscribers: subscribers || '0 subscribers',
                videoCount: videoCount || '0 videos',
                description: description || '',
                isVerified: true
              }
            })
          );
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ status: 'error', message: err.message || 'Inspection failed' }));
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), youtubeMcpServerPlugin()]
})

