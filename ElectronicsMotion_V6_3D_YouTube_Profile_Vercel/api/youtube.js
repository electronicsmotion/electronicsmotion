// Vercel Serverless Function: mengambil daftar video terbaru YouTube @electronicsmotion secara real-time
// Tanpa API key (menggunakan halaman channel + official YouTube RSS feed).

const CHANNEL_HANDLE_URL = 'https://www.youtube.com/@electronicsmotion';

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function resolveChannelId() {
  if (process.env.YOUTUBE_CHANNEL_ID) {
    return process.env.YOUTUBE_CHANNEL_ID.trim();
  }
  const res = await fetch(CHANNEL_HANDLE_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; ElectronicsMotionBot/1.0)',
      'Accept-Language': 'id,en;q=0.9'
    }
  });
  if (!res.ok) throw new Error(`Gagal memuat channel YouTube (${res.status})`);
  const html = await res.text();
  const patterns = [
    /feeds\/videos\.xml\?channel_id=(UC[A-Za-z0-9_-]{20,})/,
    /"channelId":"(UC[A-Za-z0-9_-]{20,})"/,
    /channel\/(UC[A-Za-z0-9_-]{20,})/
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match && match[1]) return match[1];
  }
  throw new Error('Channel ID YouTube tidak ditemukan');
}

function parseEntries(xml, limit = 6) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = entryRegex.exec(xml)) !== null && entries.length < limit) {
    const block = match[1];
    const videoId = (block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1] || '';
    const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const published = (block.match(/<published>([^<]+)<\/published>/) || [])[1] || '';
    const link = (block.match(/<link[^>]+href="([^"]+)"/) || [])[1] || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '');
    const thumb = (block.match(/<media:thumbnail[^>]+url="([^"]+)"/) || [])[1] || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '');
    if (videoId && title) {
      entries.push({ videoId, title, url: link, thumbnail: thumb, published });
    }
  }
  return entries;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

  try {
    const channelId = await resolveChannelId();
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
    const rssRes = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ElectronicsMotionBot/1.0)' }
    });
    if (!rssRes.ok) throw new Error(`Gagal memuat RSS YouTube (${rssRes.status})`);
    const xml = await rssRes.text();
    const videos = parseEntries(xml, 6);

    res.status(200).json({
      ok: true,
      channelId,
      channelUrl: CHANNEL_HANDLE_URL,
      updatedAt: new Date().toISOString(),
      videos
    });
  } catch (err) {
    res.status(200).json({
      ok: false,
      channelUrl: CHANNEL_HANDLE_URL,
      videos: [],
      error: err.message || 'Feed YouTube sedang tidak tersedia'
    });
  }
}
