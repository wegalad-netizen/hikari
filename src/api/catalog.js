const BASE = 'https://api.audius.co/v1';
const APP_NAME = 'Hikari';

async function getJson(pathname) {
  const sep = pathname.includes('?') ? '&' : '?';
  const url = `${BASE}${pathname}${sep}app_name=${APP_NAME}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function artworkOf(obj) {
  const art = obj?.artwork || obj?.profile_picture;
  if (!art) return null;
  return (
    art['1000x1000'] ||
    art['480x480'] ||
    art['150x150'] ||
    Object.values(art).find((v) => typeof v === 'string') ||
    null
  );
}

function normalizeSong(track) {
  return {
    id: String(track.id),
    title: track.title,
    artist: track.user?.name || track.user?.handle || 'Audius',
    album: null,
    artwork: artworkOf(track),
    stream: `${BASE}/tracks/${track.id}/stream?app_name=${APP_NAME}`,
    duration: track.duration || 0,
    genre: track.genre || '',
  };
}

function normalizePlaylist(p) {
  return {
    id: String(p.id ?? p.playlist_id),
    title: p.playlist_name,
    artist: p.user?.name || '',
    artwork: artworkOf(p),
    genre: p.genre || '',
    trackCount: p.track_count || 0,
    year: (p.release_date || '').slice(0, 4),
  };
}

function dedupeSongs(songs) {
  const seen = new Set();
  return songs.filter((s) => {
    if (!s.stream || seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}

export async function searchSongs(term, limit = 30) {
  const data = await getJson(`/tracks/search?query=${encodeURIComponent(term)}&limit=${limit}`);
  return dedupeSongs((data.data || []).map(normalizeSong));
}

export async function trendingSongs(limit = 12) {
  const data = await getJson(`/tracks/trending?time=week&limit=${limit}`);
  return dedupeSongs((data.data || []).map(normalizeSong));
}

export async function searchAlbums(term, limit = 20) {
  const data = await getJson(`/playlists/search?query=${encodeURIComponent(term)}&limit=${limit}`);
  return (data.data || []).map(normalizePlaylist);
}

export async function searchArtists(term, limit = 20) {
  const data = await getJson(`/users/search?query=${encodeURIComponent(term)}&limit=${limit}`);
  return (data.data || []).map((u) => ({
    id: String(u.id),
    name: u.name,
    genre: u.genre || '',
    artwork: artworkOf(u),
  }));
}

export async function getAlbumSongs(playlistId) {
  const [detailsRes, tracksRes] = await Promise.all([
    getJson(`/playlists/${playlistId}`).catch(() => null),
    getJson(`/playlists/${playlistId}/tracks?limit=100`),
  ]);
  const raw = detailsRes?.data;
  const playlist = Array.isArray(raw) ? raw[0] : raw;
  return {
    album: playlist ? normalizePlaylist(playlist) : null,
    songs: dedupeSongs((tracksRes.data || []).map(normalizeSong)),
  };
}
