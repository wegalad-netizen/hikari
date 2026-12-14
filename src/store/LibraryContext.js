import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';

const LibraryContext = createContext(null);

const INITIAL = {
  liked: {},
  playlists: [],
  downloads: {},
  recents: [],
  listens: [],
};

const MAX_LISTENS = 4000;
const MAX_RECENTS = 30;

function newId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function LibraryProvider({ children }) {
  const [state, setState, hydrated] = usePersistentState('hikari.library.v1', INITIAL);

  const toggleLike = useCallback((song) => {
    setState((s) => {
      const liked = { ...s.liked };
      if (liked[song.id]) delete liked[song.id];
      else liked[song.id] = song;
      return { ...s, liked };
    });
  }, []);

  const createPlaylist = useCallback((name) => {
    const id = newId('pl');
    setState((s) => ({
      ...s,
      playlists: [
        { id, name: (name || 'New playlist').trim() || 'New playlist', songs: [], createdAt: Date.now() },
        ...s.playlists,
      ],
    }));
    return id;
  }, []);

  const renamePlaylist = useCallback((id, name) => {
    setState((s) => ({
      ...s,
      playlists: s.playlists.map((p) => (p.id === id ? { ...p, name } : p)),
    }));
  }, []);

  const deletePlaylist = useCallback((id) => {
    setState((s) => ({ ...s, playlists: s.playlists.filter((p) => p.id !== id) }));
  }, []);

  const addSongToPlaylist = useCallback((id, song) => {
    setState((s) => ({
      ...s,
      playlists: s.playlists.map((p) => {
        if (p.id !== id) return p;
        if (p.songs.some((x) => x.id === song.id)) return p;
        return { ...p, songs: [...p.songs, song] };
      }),
    }));
  }, []);

  const removeSongFromPlaylist = useCallback((id, songId) => {
    setState((s) => ({
      ...s,
      playlists: s.playlists.map((p) =>
        p.id === id ? { ...p, songs: p.songs.filter((x) => x.id !== songId) } : p
      ),
    }));
  }, []);

  const addRecent = useCallback((song) => {
    setState((s) => {
      const recents = [song, ...s.recents.filter((x) => x.id !== song.id)].slice(0, MAX_RECENTS);
      return { ...s, recents };
    });
  }, []);

  const addListen = useCallback((song, seconds) => {
    setState((s) => {
      const listens = s.listens.slice();
      const last = listens[listens.length - 1];
      const now = Date.now();
      if (last && last.song.id === song.id && now - last.at < 120000) {
        listens[listens.length - 1] = { ...last, at: now, seconds: last.seconds + seconds };
      } else {
        listens.push({
          at: now,
          seconds,
          song: {
            id: song.id,
            title: song.title,
            artist: song.artist,
            artwork: song.artwork,
            genre: song.genre,
          },
        });
        if (listens.length > MAX_LISTENS) listens.splice(0, listens.length - MAX_LISTENS);
      }
      return { ...s, listens };
    });
  }, []);

  const addDownload = useCallback((song, uri) => {
    setState((s) => ({ ...s, downloads: { ...s.downloads, [song.id]: { song, uri } } }));
  }, []);

  const removeDownload = useCallback((songId) => {
    setState((s) => {
      const downloads = { ...s.downloads };
      delete downloads[songId];
      return { ...s, downloads };
    });
  }, []);

  const clearListening = useCallback(() => {
    setState((s) => ({ ...s, listens: [] }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      hydrated,
      likedCount: Object.keys(state.liked).length,
      downloadCount: Object.keys(state.downloads).length,
      isLiked: (id) => !!state.liked[id],
      toggleLike,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      addRecent,
      addListen,
      addDownload,
      removeDownload,
      clearListening,
    }),
    [
      state,
      hydrated,
      toggleLike,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      addRecent,
      addListen,
      addDownload,
      removeDownload,
      clearListening,
    ]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider');
  return ctx;
}
