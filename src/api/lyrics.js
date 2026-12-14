export async function fetchLyrics(song) {
  if (!song) return null;
  const artist = encodeURIComponent(song.artist);
  const title = encodeURIComponent(song.title.replace(/\s*\(.*?\)\s*/g, '').trim());
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`https://api.lyrics.ovh/v1/${artist}/${title}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = (data.lyrics || '').trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
