import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useLibrary } from './LibraryContext';

const PlayerContext = createContext(null);

/**
 * Playback store. Owns the single native audio player and the play queue.
 * repeat: 'off' | 'all' | 'one'
 */
export function PlayerProvider({ children }) {
  const library = useLibrary();
  const libraryRef = useRef(library);
  libraryRef.current = library;

  const playerRef = useRef(null);
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off');

  const queueRef = useRef(queue);
  queueRef.current = queue;
  const indexRef = useRef(index);
  indexRef.current = index;
  const shuffleRef = useRef(shuffle);
  shuffleRef.current = shuffle;
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;

  const endHandlerRef = useRef(() => {});
  const playAtRef = useRef(() => {});

  const current = queue[index] || null;

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      shouldPlayInBackground: true,
    }).catch(() => {});
    return () => {
      if (playerRef.current) playerRef.current.remove();
    };
  }, []);

  const ensurePlayer = useCallback(() => {
    if (!playerRef.current) {
      const player = createAudioPlayer(null, { updateInterval: 500 });
      player.addListener('playbackStatusUpdate', (status) => {
        setIsPlaying(!!status.playing);
        setPosition(status.currentTime || 0);
        if (status.duration) setDuration(status.duration);
        if (status.didJustFinish) endHandlerRef.current();
      });
      playerRef.current = player;
    }
    return playerRef.current;
  }, []);

  const playAt = useCallback(
    (i, list) => {
      const q = list || queueRef.current;
      const song = q[i];
      if (!song) return;
      const player = ensurePlayer();
      setIndex(i);
      setPosition(0);
      setDuration(0);
      const localUri = libraryRef.current.downloads?.[song.id]?.uri;
      const uri = localUri || song.stream;
      if (!uri) return;
      player.replace(uri);
      player.play();
      try {
        player.setActiveForLockScreen(
          true,
          {
            title: song.title,
            artist: song.artist,
            albumTitle: song.album || 'Hikari',
            artworkUrl: song.artwork || undefined,
          },
          { showSeekForward: true, showSeekBackward: true }
        );
      } catch {
        // lock screen controls are best-effort (not available everywhere)
      }
      setIsPlaying(true);
      libraryRef.current.addRecent(song);
    },
    [ensurePlayer]
  );
  playAtRef.current = playAt;

  const playSongs = useCallback(
    (songs, startIndex = 0) => {
      if (!songs || !songs.length) return;
      const start = Math.max(0, Math.min(startIndex, songs.length - 1));
      setQueue(songs);
      queueRef.current = songs;
      playAt(start, songs);
    },
    [playAt]
  );

  const playSong = useCallback(
    (song) => {
      const existing = queueRef.current.findIndex((s) => s.id === song.id);
      if (existing >= 0) {
        playAt(existing);
      } else {
        playSongs([song], 0);
      }
    },
    [playAt, playSongs]
  );

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player || !queueRef.current.length) return;
    if (player.playing) {
      player.pause();
      setIsPlaying(false);
    } else {
      // If the track ended, restart it instead of doing nothing.
      if (player.duration && player.currentTime >= player.duration - 0.5) {
        player.seekTo(0).catch(() => {});
        setPosition(0);
      }
      player.play();
      setIsPlaying(true);
    }
  }, []);

  const next = useCallback(() => {
    const q = queueRef.current;
    if (!q.length) return;
    let i;
    if (shuffleRef.current && q.length > 1) {
      do {
        i = Math.floor(Math.random() * q.length);
      } while (i === indexRef.current);
    } else {
      i = (indexRef.current + 1) % q.length;
    }
    playAt(i);
  }, [playAt]);

  const prev = useCallback(() => {
    const player = playerRef.current;
    if (player && player.currentTime > 3) {
      player.seekTo(0).catch(() => {});
      setPosition(0);
      return;
    }
    const q = queueRef.current;
    if (!q.length) return;
    const i = (indexRef.current - 1 + q.length) % q.length;
    playAt(i);
  }, [playAt]);

  const seekTo = useCallback((seconds) => {
    const player = playerRef.current;
    if (!player) return;
    const clamped = Math.max(0, seconds);
    setPosition(clamped);
    player.seekTo(clamped).catch(() => {});
  }, []);

  const addToQueue = useCallback((song) => {
    setQueue((q) => [...q, song]);
  }, []);

  const playNext = useCallback((song) => {
    setQueue((q) => {
      const copy = [...q];
      copy.splice(indexRef.current + 1, 0, song);
      return copy;
    });
  }, []);

  const removeFromQueue = useCallback(
    (i) => {
      const q = queueRef.current;
      if (i === indexRef.current) {
        const player = playerRef.current;
        if (player) player.pause();
        const nextQ = q.filter((_, idx) => idx !== i);
        setQueue(nextQ);
        if (nextQ.length) {
          const newIndex = Math.min(indexRef.current, nextQ.length - 1);
          setIndex(newIndex);
          playAt(newIndex, nextQ);
        } else {
          setIndex(0);
          setIsPlaying(false);
          setPosition(0);
          setDuration(0);
        }
        return;
      }
      setQueue(q.filter((_, idx) => idx !== i));
      if (i < indexRef.current) setIndex(indexRef.current - 1);
    },
    [playAt]
  );

  const jumpTo = useCallback((i) => playAt(i), [playAt]);

  const toggleShuffle = useCallback(() => setShuffle((v) => !v), []);
  const cycleRepeat = useCallback(
    () => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')),
    []
  );

  useEffect(() => {
    endHandlerRef.current = () => {
      const q = queueRef.current;
      if (!q.length) return;
      if (repeatRef.current === 'one') {
        const player = playerRef.current;
        if (player) {
          player.seekTo(0).catch(() => {});
          player.play();
        }
        return;
      }
      let i;
      if (shuffleRef.current && q.length > 1) {
        do {
          i = Math.floor(Math.random() * q.length);
        } while (i === indexRef.current);
      } else {
        i = indexRef.current + 1;
      }
      if (i >= q.length) {
        if (repeatRef.current === 'all') i = 0;
        else {
          setIsPlaying(false);
          setPosition(0);
          return;
        }
      }
      playAtRef.current(i);
    };
  });

  useEffect(() => {
    if (!isPlaying || !current) return;
    const id = setInterval(() => {
      libraryRef.current.addListen(current, 5);
    }, 5000);
    return () => clearInterval(id);
  }, [isPlaying, current?.id]);

  const value = useMemo(
    () => ({
      queue,
      index,
      current,
      isPlaying,
      position,
      duration,
      progress: duration ? Math.min(1, position / duration) : 0,
      shuffle,
      repeat,
      playSongs,
      playSong,
      togglePlay,
      next,
      prev,
      seekTo,
      jumpTo,
      addToQueue,
      playNext,
      removeFromQueue,
      toggleShuffle,
      cycleRepeat,
    }),
    [
      queue,
      index,
      current,
      isPlaying,
      position,
      duration,
      shuffle,
      repeat,
      playSongs,
      playSong,
      togglePlay,
      next,
      prev,
      seekTo,
      jumpTo,
      addToQueue,
      playNext,
      removeFromQueue,
      toggleShuffle,
      cycleRepeat,
    ]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
