/**
 * Aggregations over the listening log stored in the library.
 * Each entry: { at: timestamp, seconds, song: {id,title,artist,artwork,genre} }
 */
export function aggregateListens(listens, since = 0) {
  const bySong = new Map();
  const byArtist = new Map();
  const byGenre = new Map();
  let totalSeconds = 0;

  for (const entry of listens) {
    if (!entry || entry.at < since) continue;
    const seconds = entry.seconds || 0;
    const song = entry.song;
    if (!song) continue;
    totalSeconds += seconds;

    const songAgg = bySong.get(song.id) || { song, seconds: 0 };
    songAgg.seconds += seconds;
    bySong.set(song.id, songAgg);

    const artistAgg = byArtist.get(song.artist) || {
      name: song.artist,
      artwork: song.artwork,
      seconds: 0,
    };
    artistAgg.seconds += seconds;
    byArtist.set(song.artist, artistAgg);

    const genre = song.genre || 'Other';
    byGenre.set(genre, (byGenre.get(genre) || 0) + seconds);
  }

  return {
    totalSeconds,
    songs: [...bySong.values()].sort((a, b) => b.seconds - a.seconds),
    artists: [...byArtist.values()].sort((a, b) => b.seconds - a.seconds),
    genres: [...byGenre.entries()]
      .map(([name, seconds]) => ({ name, seconds }))
      .sort((a, b) => b.seconds - a.seconds),
  };
}

export function secondsForBoard(listens, since, board) {
  let total = 0;
  for (const entry of listens) {
    if (!entry || entry.at < since) continue;
    if (!matchesBoard(entry, board)) continue;
    total += entry.seconds || 0;
  }
  return total;
}

export function matchesBoard(entry, board) {
  if (!board || board === 'overall') return true;
  if (board === 'after-midnight') {
    const hour = new Date(entry.at).getHours();
    return hour < 5;
  }
  const genre = (entry.song?.genre || '').toLowerCase();
  return genre.includes(board.toLowerCase());
}

export const PERIODS = [
  { key: 'week', label: 'This week', since: () => startOfCurrentWeek() },
  { key: 'month', label: 'This month', since: () => startOfCurrentMonth() },
  { key: 'year', label: 'This year', since: () => startOfCurrentYear() },
  { key: 'all', label: 'All time', since: () => 0 },
];

function startOfCurrentWeek() {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfCurrentMonth() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfCurrentYear() {
  const d = new Date();
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
