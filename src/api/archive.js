const SEARCH = 'https://archive.org/advancedsearch.php';
const METADATA = 'https://archive.org/metadata';

const AUDIO_EXT = /\.(mp3|m4a|ogg|oga|wav|flac)$/i;

async function getJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function parseLength(length) {
  if (length == null) return 0;
  const s = String(length);
  if (s.includes(':')) {
    return s
      .split(':')
      .map(Number)
      .reduce((acc, n) => acc * 60 + n, 0);
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function cleanName(name) {
  return String(name)
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Searches the Internet Archive for public audio and returns playable songs.
 * Used for Sinhala music, which the Audius catalog barely carries.
 */
export async function searchArchiveSongs(query, limit = 12) {
  const rows = Math.max(1, Math.min(limit, 12));
  const year = new Date().getFullYear();
  // Only modern uploads: the archive is full of old recordings and talks.
  const q = `${query} AND mediatype:audio AND year:[2020 TO ${year}]`;
  const url =
    `${SEARCH}?q=${encodeURIComponent(q)}` +
    `&fl[]=identifier&fl[]=title&fl[]=creator&rows=${rows}&page=1&output=json` +
    `&sort[]=addeddate+desc`;
  const data = await getJson(url);
  const docs = data?.response?.docs || [];

  const groups = await Promise.all(
    docs.map(async (doc) => {
      try {
        const meta = await getJson(`${METADATA}/${encodeURIComponent(doc.identifier)}`);
        const creator = meta?.metadata?.creator;
        const artist =
          (Array.isArray(creator) ? creator[0] : creator) || doc.creator || 'Unknown artist';
        const files = (meta?.files || [])
          .filter((f) => AUDIO_EXT.test(f.name || ''))
          .filter((f) => !/^__ia_thumb/.test(f.name || ''))
          .sort((a, b) => {
            const ta = Number(a.track) || 0;
            const tb = Number(b.track) || 0;
            if (ta && tb && ta !== tb) return ta - tb;
            return String(a.name).localeCompare(String(b.name));
          })
          .slice(0, 4);

        return files.map((f) => ({
          id: `${doc.identifier}/${f.name}`,
          title: f.title || cleanName(String(f.name).split('/').pop()),
          artist: String(artist),
          album: doc.title,
          artwork: `https://archive.org/services/img/${doc.identifier}`,
          stream: `https://archive.org/download/${doc.identifier}/${String(f.name)
            .split('/')
            .map(encodeURIComponent)
            .join('/')}`,
          duration: parseLength(f.length),
          genre: 'Sinhala',
        }));
      } catch {
        return [];
      }
    })
  );

  return groups.flat().slice(0, 40);
}
