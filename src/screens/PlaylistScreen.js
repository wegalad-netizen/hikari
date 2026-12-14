import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import EmptyState from '../components/EmptyState';
import Sheet from '../components/Sheet';
import SongRow from '../components/SongRow';
import SongActionsSheet from '../components/SongActionsSheet';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

export default function PlaylistScreen({ route, navigation }) {
  const { playlistId } = route.params || {};
  const insets = useSafeAreaInsets();
  const library = useLibrary();
  const player = usePlayer();
  const [selected, setSelected] = useState(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [name, setName] = useState('');

  const playlist = library.playlists.find((p) => p.id === playlistId);

  if (!playlist) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <EmptyState icon="albums-outline" title="Playlist not found" subtitle="It may have been deleted." />
      </View>
    );
  }

  const cover = playlist.songs[0]?.artwork;

  const confirmDelete = () => {
    Alert.alert('Delete playlist', `Delete “${playlist.name}”? This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          library.deletePlaylist(playlist.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 110 }}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={10}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              onPress={() => {
                setName(playlist.name);
                setRenameOpen(true);
              }}
              style={styles.back}
              hitSlop={10}
            >
              <Ionicons name="pencil" size={17} color={colors.text} />
            </Pressable>
            <Pressable onPress={confirmDelete} style={styles.back} hitSlop={10}>
              <Ionicons name="trash-outline" size={17} color={colors.danger} />
            </Pressable>
          </View>
        </View>

        <View style={styles.header}>
          <Artwork uri={cover} size={130} radius={16} />
          <Text style={styles.title}>{playlist.name}</Text>
          <Text style={styles.meta}>
            {playlist.songs.length} {playlist.songs.length === 1 ? 'song' : 'songs'}
          </Text>
          <View style={styles.actions}>
            <Pressable
              style={[styles.playBtn, !playlist.songs.length && { opacity: 0.4 }]}
              disabled={!playlist.songs.length}
              onPress={() => player.playSongs(playlist.songs, 0)}
            >
              <Ionicons name="play" size={16} color="#111" />
              <Text style={styles.playBtnText}>Play</Text>
            </Pressable>
            <Pressable
              style={styles.shuffleBtn}
              disabled={!playlist.songs.length}
              onPress={() =>
                player.playSongs(
                  playlist.songs,
                  Math.floor(Math.random() * playlist.songs.length)
                )
              }
            >
              <Ionicons name="shuffle" size={16} color={colors.text} />
            </Pressable>
          </View>
        </View>

        {playlist.songs.length ? (
          playlist.songs.map((song, i) => (
            <SongRow
              key={`${song.id}-${i}`}
              song={song}
              active={player.current?.id === song.id}
              onPress={() => player.playSongs(playlist.songs, i)}
              onMore={() => setSelected(song)}
            />
          ))
        ) : (
          <EmptyState
            icon="add-circle-outline"
            title="This playlist is empty"
            subtitle="Open any song's ••• menu and add it here."
          />
        )}
      </ScrollView>

      <SongActionsSheet song={selected} visible={!!selected} onClose={() => setSelected(null)} />

      <Sheet visible={renameOpen} onClose={() => setRenameOpen(false)}>
        <View style={{ paddingHorizontal: 18, paddingTop: 8 }}>
          <Text style={styles.sheetTitle}>Rename playlist</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={styles.input}
            autoFocus
            placeholder="Playlist name"
            placeholderTextColor={colors.faint}
            returnKeyType="done"
            onSubmitEditing={() => {
              if (name.trim()) library.renamePlaylist(playlist.id, name.trim());
              setRenameOpen(false);
            }}
          />
          <Pressable
            style={styles.saveBtn}
            onPress={() => {
              if (name.trim()) library.renamePlaylist(playlist.id, name.trim());
              setRenameOpen(false);
            }}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </Pressable>
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  back: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { alignItems: 'center', paddingHorizontal: 24, marginTop: 10 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  meta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 10 },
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
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    marginTop: 14,
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 13,
    marginTop: 12,
  },
  saveBtnText: { color: '#1A1206', fontSize: 14, fontWeight: '800' },
});
