export const YOUTUBE_API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY || '';

/** Accepts a full YouTube/YouTube Music URL or a raw 11-char video id. */
export function parseYouTubeId(input) {
  if (!input) return null;
  const s = String(input).trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /(?:youtube\.com|youtube-nocookie\.com)\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/|v\/)([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) return m[1];
  }
  return null;
}

export function youtubeThumbnail(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function decodeEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

// Titles/channels that are talks or worship rather than music.
const BLOCKED_CONTENT =
  /buddh|dhamma|bhavana|pirith|nasheed|quran|islam|muslim|christian|gospel|hindu|bhajan|devotional|sermon|preach|church|monk|thero|පිරිත්|දේශනා|භාවනා|බුද්ධ|කුරාන/i;

/** No API key needed: resolves title, channel and artwork for one video. */
export async function fetchYouTubeOEmbed(id) {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    `https://www.youtube.com/watch?v=${id}`
  )}&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Video not found or unavailable');
  const data = await res.json();
  return {
    id,
    title: decodeEntities(data.title || 'YouTube video'),
    channel: data.author_name || 'YouTube',
    artwork: data.thumbnail_url || youtubeThumbnail(id),
  };
}

/** Music search through the YouTube Data API (needs EXPO_PUBLIC_YOUTUBE_API_KEY). */
export async function searchYouTube(query, { publishedAfter, order } = {}) {
  if (!YOUTUBE_API_KEY) throw new Error('No YouTube API key configured');
  const url =
    'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video' +
    `&videoCategoryId=10&maxResults=25&q=${encodeURIComponent(query)}&key=${YOUTUBE_API_KEY}` +
    (publishedAfter ? `&publishedAfter=${encodeURIComponent(publishedAfter)}` : '') +
    (order ? `&order=${encodeURIComponent(order)}` : '');
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `YouTube search failed (${res.status})`);
  }
  return (data.items || [])
    .filter((item) => item.id?.videoId)
    .filter(
      (item) =>
        !BLOCKED_CONTENT.test(`${item.snippet?.title || ''} ${item.snippet?.channelTitle || ''}`)
    )
    .map((item) => ({
      id: item.id.videoId,
      title: decodeEntities(item.snippet.title),
      channel: item.snippet.channelTitle,
      artwork: item.snippet.thumbnails?.medium?.url || youtubeThumbnail(item.id.videoId),
    }));
}
