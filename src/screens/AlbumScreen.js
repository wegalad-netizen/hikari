import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import SongRow from '../components/SongRow';
import SongActionsSheet from '../components/SongActionsSheet';
import EmptyState from '../components/EmptyState';
import { getAlbumSongs } from '../api/catalog';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

export default function AlbumScreen({ route, navigation }) {
  const { collectionId, title, artist, artwork } = route.params || {};
  const insets = useSafeAreaInsets();
  const player = usePlayer();
  const [album, setAlbum] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getAlbumSongs(collectionId)
      .then(({ album: a, songs: s }) => {
        if (!alive) return;
        setAlbum(a);
        setSongs(s);
      })
      .catch((e) => alive && setError(String(e?.message || e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [collectionId]);

  const cover = album?.artwork || artwork;

  return (
    <View style={styles.root}>
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + 8 }}>
            <View style={styles.topBar}>
              <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.back}>
                <Ionicons name="chevron-back" size={24} color={colors.text} />
              </Pressable>
            </View>
            <View style={styles.hero}>
              <Artwork uri={cover} size={150} radius={18} />
              <Text style={styles.title}>{album?.title || title}</Text>
              <Text style={styles.artist}>{album?.artist || artist}</Text>
              <Text style={styles.meta}>
                {[album?.year, album?.genre, `${songs.length} songs`].filter(Boolean).join('  ·  ')}
              </Text>
              <View style={styles.actions}>
                <Pressable
                  style={styles.playBtn}
                  onPress={() => player.playSongs(songs, 0)}
                  disabled={!songs.length}
                >
                  <Ionicons name="play" size={16} color="#111" />
                  <Text style={styles.playBtnText}>Play</Text>
                </Pressable>
                <Pressable
                  style={styles.shuffleBtn}
                  onPress={() =>
                    songs.length && player.playSongs(songs, Math.floor(Math.random() * songs.length))
                  }
                >
                  <Ionicons name="shuffle" size={16} color={colors.text} />
                </Pressable>
              </View>
            </View>
            {loading ? (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.accent} />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon={error ? 'cloud-offline-outline' : 'musical-notes-outline'}
              title={error ? "Couldn't load this album" : 'No playable songs'}
              subtitle={
                error
                  ? 'Check your connection and try again.'
                  : 'This album has no streamable songs.'
              }
            />
          ) : null
        }
        renderItem={({ item, index }) => (
          <SongRow
            song={item}
            active={player.current?.id === item.id}
            onPress={() => player.playSongs(songs, index)}
            onMore={() => setSelected(item)}
          />
        )}
      />
      <SongActionsSheet song={selected} visible={!!selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: { paddingHorizontal: 12 },
  back: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', paddingHorizontal: 24, marginTop: 8 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.4, marginTop: 16, textAlign: 'center' },
  artist: { color: colors.muted, fontSize: 13, marginTop: 6 },
  meta: { color: colors.faint, fontSize: 11, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 18, marginBottom: 12 },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.text,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  playBtnText: { color: '#111', fontSize: 13, fontWeight: '700' },
  shuffleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loading: { paddingVertical: 30 },
});
