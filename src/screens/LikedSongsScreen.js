import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import SongRow from '../components/SongRow';
import SongActionsSheet from '../components/SongActionsSheet';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

export default function LikedSongsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const library = useLibrary();
  const player = usePlayer();
  const [selected, setSelected] = useState(null);
  const songs = useMemo(() => Object.values(library.liked), [library.liked]);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 110 }}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={10}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.header}>
          <View style={styles.heartWrap}>
            <Ionicons name="heart" size={42} color={colors.like} />
          </View>
          <Text style={styles.title}>Liked songs</Text>
          <Text style={styles.meta}>{songs.length} songs</Text>
          <Pressable
            style={[styles.playBtn, !songs.length && { opacity: 0.4 }]}
            disabled={!songs.length}
            onPress={() => player.playSongs(songs, 0)}
          >
            <Ionicons name="play" size={16} color="#111" />
            <Text style={styles.playBtnText}>Play all</Text>
          </Pressable>
        </View>
        {songs.length ? (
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
          <EmptyState
            icon="heart-outline"
            title="Nothing liked yet"
            subtitle="Tap the heart on a song and it lands here."
          />
        )}
      </ScrollView>
      <SongActionsSheet song={selected} visible={!!selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: { paddingHorizontal: 12 },
  back: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { alignItems: 'center', marginTop: 6, marginBottom: 10 },
  heartWrap: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: 'rgba(255,93,143,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 14 },
  meta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.text,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 10,
    marginTop: 16,
  },
  playBtnText: { color: '#111', fontSize: 13, fontWeight: '700' },
});
