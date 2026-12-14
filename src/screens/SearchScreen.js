import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Artwork from '../components/Artwork';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import SongRow from '../components/SongRow';
import SongActionsSheet from '../components/SongActionsSheet';
import { searchAlbums, searchArtists, searchSongs } from '../api/catalog';
import { SEARCH_SUGGESTIONS } from '../data/mixes';
import { usePlayer } from '../store/PlayerContext';
import { colors, gradients } from '../theme';

const TABS = [
  { key: 'songs', label: 'Songs' },
  { key: 'albums', label: 'Albums' },
  { key: 'artists', label: 'Artists' },
];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const player = usePlayer();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('songs');
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSongs([]);
      setAlbums([]);
      setArtists([]);
      setError(null);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      const fn =
        tab === 'songs' ? searchSongs : tab === 'albums' ? searchAlbums : searchArtists;
      fn(q, 30)
        .then((res) => {
          if (!alive) return;
          if (tab === 'songs') setSongs(res);
          else if (tab === 'albums') setAlbums(res);
          else setArtists(res);
        })
        .catch((e) => alive && setError(String(e?.message || e)))
        .finally(() => alive && setLoading(false));
    }, 420);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [query, tab, refresh]);

  const hasQuery = !!query.trim();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 14 }]}>
      <Text style={styles.title}>Search</Text>

      <View style={styles.inputWrap}>
        <Ionicons name="search" size={17} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Songs, artists, albums…"
          placeholderTextColor={colors.faint}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Ionicons name="close-circle" size={17} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.tabs}>
        {TABS.map((t) => (
          <Chip key={t.key} label={t.label} active={tab === t.key} onPress={() => setTab(t.key)} />
        ))}
      </View>

      {!hasQuery ? (
        <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
          <Text style={styles.hintLabel}>Try searching for</Text>
          <View style={styles.suggestions}>
            {SEARCH_SUGGESTIONS.map((s) => (
              <Chip key={s} label={s} onPress={() => setQuery(s)} />
            ))}
          </View>
        </View>
      ) : loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : error ? (
        <View>
          <EmptyState
            icon="cloud-offline-outline"
            title="Search failed"
            subtitle="Check your connection and try again."
          />
          <Pressable style={styles.retry} onPress={() => setRefresh((r) => r + 1)}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 150 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {tab === 'songs' ? (
            songs.length ? (
              songs.map((song, i) => (
                <SongRow
                  key={song.id}
                  song={song}
                  active={player.current?.id === song.id}
                  onPress={() => player.playSongs(songs, i)}
                  onMore={() => setSelected(song)}
                />
              ))
            ) : (
              <EmptyState title="No songs found" subtitle={`Nothing matched “${query}”.`} />
            )
          ) : null}

          {tab === 'albums' ? (
            albums.length ? (
              <View style={styles.albumGrid}>
                {albums.map((album, i) => (
                  <Pressable
                    key={album.id}
                    style={styles.albumCard}
                    onPress={() =>
                      navigation.navigate('Album', {
                        collectionId: album.id,
                        title: album.title,
                        artist: album.artist,
                        artwork: album.artwork,
                      })
                    }
                  >
                    <Artwork uri={album.artwork} size={160} radius={12} style={styles.albumArt} />
                    <Text numberOfLines={1} style={styles.albumTitle}>
                      {album.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.albumArtist}>
                      {album.artist}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <EmptyState title="No albums found" subtitle={`Nothing matched “${query}”.`} />
            )
          ) : null}

          {tab === 'artists' ? (
            artists.length ? (
              artists.map((artist) => (
                <Pressable
                  key={artist.id}
                  style={styles.artistRow}
                  onPress={() =>
                    navigation.navigate('Collection', {
                      title: artist.name,
                      subtitle: artist.genre,
                      term: artist.name,
                      emoji: '🎤',
                      gradientIndex: 4,
                    })
                  }
                >
                  <View style={styles.artistAvatar}>
                    <Text style={styles.artistInitial}>{artist.name.slice(0, 1)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.artistName}>{artist.name}</Text>
                    <Text style={styles.artistGenre}>{artist.genre || 'Artist'}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.faint} />
                </Pressable>
              ))
            ) : (
              <EmptyState title="No artists found" subtitle={`Nothing matched “${query}”.`} />
            )
          ) : null}
        </ScrollView>
      )}

      <SongActionsSheet song={selected} visible={!!selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6, paddingHorizontal: 16 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  input: { flex: 1, color: colors.text, fontSize: 14, padding: 0 },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 14 },
  hintLabel: { color: colors.muted, fontSize: 12.5, fontWeight: '600', marginBottom: 10 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  center: { marginTop: 50, alignItems: 'center' },
  retry: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  retryText: { color: colors.text, fontSize: 12.5, fontWeight: '700' },
  albumGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingTop: 14, gap: 12 },
  albumCard: { width: '47%' },
  albumArt: { width: '100%', aspectRatio: 1, height: undefined },
  albumTitle: { color: colors.text, fontSize: 12.5, fontWeight: '600', marginTop: 7 },
  albumArtist: { color: colors.muted, fontSize: 11, marginTop: 2 },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  artistAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artistInitial: { color: colors.accent, fontSize: 18, fontWeight: '800' },
  artistName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  artistGenre: { color: colors.muted, fontSize: 11.5, marginTop: 2 },
});
