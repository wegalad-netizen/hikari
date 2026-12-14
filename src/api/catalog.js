const BASE = 'https://itunes.apple.com';
const COUNTRY = 'US';

function bigArt(url) {
  if (!url) return null;
  return url.replace(/\/\d+x\d+bb\./, '/600x600bb.');
}

function normalizeSong(item) {
  return {
    id: String(item.trackId),
    title: item.trackName,
    artist: item.artistName,
    album: item.collectionName,
    artwork: bigArt(item.artworkUrl100 || item.artworkUrl60),
    preview: item.previewUrl,
    duration: item.trackTimeMillis ? item.trackTimeMillis / 1000 : 0,
    genre: item.primaryGenreName || '',
  };
}

async function getJson(url) {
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

function dedupeSongs(songs) {
  const seen = new Set();
  return songs.filter((s) => {
    if (!s.preview || seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}

export async function searchSongs(term, limit = 30) {
  const url = `${BASE}/search?term=${encodeURIComponent(term)}&entity=song&limit=${limit}&country=${COUNTRY}`;
  const data = await getJson(url);
  return dedupeSongs((data.results || []).map(normalizeSong));
}

export async function searchAlbums(term, limit = 20) {
  const url = `${BASE}/search?term=${encodeURIComponent(term)}&entity=album&limit=${limit}&country=${COUNTRY}`;
  const data = await getJson(url);
  return (data.results || [])
    .filter((r) => r.collectionId)
    .map((r) => ({
      id: String(r.collectionId),
      title: r.collectionName,
      artist: r.artistName,
      artwork: bigArt(r.artworkUrl100),
      genre: r.primaryGenreName || '',
      trackCount: r.trackCount || 0,
      year: (r.releaseDate || '').slice(0, 4),
    }));
}

export async function searchArtists(term, limit = 20) {
  const url = `${BASE}/search?term=${encodeURIComponent(term)}&entity=musicArtist&limit=${limit}&country=${COUNTRY}`;
  const data = await getJson(url);
  return (data.results || [])
    .filter((r) => r.artistId)
    .map((r) => ({
      id: String(r.artistId),
      name: r.artistName,
      genre: r.primaryGenreName || '',
    }));
}

export async function getAlbumSongs(collectionId) {
  const url = `${BASE}/lookup?id=${collectionId}&entity=song&limit=200&country=${COUNTRY}`;
  const data = await getJson(url);
  const results = data.results || [];
  const album = results.find((r) => r.wrapperType === 'collection');
  const songs = dedupeSongs(
    results.filter((r) => r.wrapperType === 'track' && r.kind === 'song').map(normalizeSong)
  );
  return {
    album: album
      ? {
          id: String(album.collectionId),
          title: album.collectionName,
          artist: album.artistName,
          artwork: bigArt(album.artworkUrl100),
          genre: album.primaryGenreName || '',
          year: (album.releaseDate || '').slice(0, 4),
        }
      : null,
    songs,
  };
}
