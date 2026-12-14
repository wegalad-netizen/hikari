import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import Sheet from '../components/Sheet';
import SongRow from '../components/SongRow';
import SongActionsSheet from '../components/SongActionsSheet';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

const SEGMENTS = [
  { key: 'playlists', label: 'Playlists' },
  { key: 'liked', label: 'Liked' },
  { key: 'downloads', label: 'Downloads' },
  { key: 'recent', label: 'Recent' },
];

function PlaylistCover({ songs, size = 52 }) {
  const covers = songs.slice(0, 4);
  if (!covers.length) {
    return (
      <View style={[styles.coverFallback, { width: size, height: size }]}>
        <Ionicons name="musical-notes" size={20} color={colors.faint} />
      </View>
    );
  }
  return (
    <View style={[styles.coverGrid, { width: size, height: size }]}>
      {covers.map((s, i) => (
        <Artwork
          key={s.id + i}
          uri={s.artwork}
          size={covers.length === 1 ? size : size / 2 - 1}
          radius={covers.length === 1 ? 10 : 2}
        />
      ))}
    </View>
  );
}

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const library = useLibrary();
  const player = usePlayer();
  const [segment, setSegment] = useState('playlists');
  const [selected, setSelected] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const likedSongs = useMemo(() => Object.values(library.liked), [library.liked]);
  const downloadedSongs = useMemo(
    () => Object.values(library.downloads).map((d) => d.song),
    [library.downloads]
  );

  const createPlaylist = () => {
    const name = newName.trim() || 'New playlist';
    const id = library.createPlaylist(name);
    setNewName('');
    setCreateOpen(false);
    navigation.navigate('Playlist', { playlistId: id });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 14 }]}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Your library</Text>
        <Pressable style={styles.iconBtn} onPress={() => setCreateOpen(true)} hitSlop={8}>
          <Ionicons name="add" size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.segments}>
        {SEGMENTS.map((s) => (
          <Chip key={s.key} label={s.label} active={segment === s.key} onPress={() => setSegment(s.key)} />
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        {segment === 'playlists' ? (
          <>
            <Pressable style={styles.newPlaylistRow} onPress={() => setCreateOpen(true)}>
              <View style={styles.newPlaylistIcon}>
                <Ionicons name="add" size={22} color={colors.accent} />
              </View>
              <Text style={styles.newPlaylistText}>New playlist</Text>
            </Pressable>
            {library.playlists.length === 0 ? (
              <EmptyState
                icon="albums-outline"
                title="No playlists yet"
                subtitle="Create one and start collecting songs you love."
              />
            ) : (
              library.playlists.map((p) => (
                <Pressable
                  key={p.id}
                  style={styles.row}
                  onPress={() => navigation.navigate('Playlist', { playlistId: p.id })}
                >
                  <PlaylistCover songs={p.songs} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text style={styles.rowSub}>
                      {p.songs.length} {p.songs.length === 1 ? 'song' : 'songs'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.faint} />
                </Pressable>
              ))
            )}
          </>
        ) : null}

        {segment === 'liked' ? (
          likedSongs.length ? (
            <>
              <View style={styles.listHeader}>
                <Text style={styles.listHeaderText}>Liked songs · {likedSongs.length}</Text>
                <Pressable onPress={() => player.playSongs(likedSongs, 0)} hitSlop={8}>
                  <Ionicons name="play-circle" size={30} color={colors.accent} />
                </Pressable>
              </View>
              {likedSongs.map((song, i) => (
                <SongRow
                  key={song.id}
                  song={song}
                  active={player.current?.id === song.id}
                  onPress={() => player.playSongs(likedSongs, i)}
                  onMore={() => setSelected(song)}
                />
              ))}
            </>
          ) : (
            <EmptyState
              icon="heart-outline"
              title="No liked songs"
              subtitle="Tap the heart on any song to keep it here."
            />
          )
        ) : null}

        {segment === 'downloads' ? (
          downloadedSongs.length ? (
            downloadedSongs.map((song, i) => (
              <SongRow
                key={song.id}
                song={song}
                active={player.current?.id === song.id}
                onPress={() => player.playSongs(downloadedSongs, i)}
                onMore={() => setSelected(song)}
                right={<Ionicons name="checkmark-circle" size={16} color={colors.accent} />}
              />
            ))
          ) : (
            <EmptyState
              icon="cloud-download-outline"
              title="No downloads"
              subtitle="Download songs from the ••• menu to play them offline."
            />
          )
        ) : null}

        {segment === 'recent' ? (
          library.recents.length ? (
            library.recents.map((song, i) => (
              <SongRow
                key={song.id}
                song={song}
                active={player.current?.id === song.id}
                onPress={() => player.playSongs(library.recents, i)}
                onMore={() => setSelected(song)}
              />
            ))
          ) : (
            <EmptyState
              icon="time-outline"
              title="Nothing played yet"
              subtitle="Songs you play will show up here."
            />
          )
        ) : null}
      </ScrollView>

      <SongActionsSheet song={selected} visible={!!selected} onClose={() => setSelected(null)} />

      <Sheet visible={createOpen} onClose={() => setCreateOpen(false)}>
        <View style={{ paddingHorizontal: 18, paddingTop: 8 }}>
          <Text style={styles.sheetTitle}>New playlist</Text>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Playlist name"
            placeholderTextColor={colors.faint}
            style={styles.sheetInput}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={createPlaylist}
          />
          <Pressable style={styles.sheetBtn} onPress={createPlaylist}>
            <Text style={styles.sheetBtnText}>Create playlist</Text>
          </Pressable>
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segments: { paddingHorizontal: 16, gap: 8, paddingVertical: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  rowSub: { color: colors.muted, fontSize: 11.5, marginTop: 3 },
  coverFallback: {
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, overflow: 'hidden', borderRadius: 10 },
  newPlaylistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  newPlaylistIcon: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newPlaylistText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  listHeaderText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sheetInput: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    marginTop: 14,
    fontSize: 14,
  },
  sheetBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 13,
    marginTop: 12,
  },
  sheetBtnText: { color: '#1A1206', fontSize: 14, fontWeight: '800' },
});
