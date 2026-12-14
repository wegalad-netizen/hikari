import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Directory, File, Paths } from 'expo-file-system';
import Sheet from './Sheet';
import Artwork from './Artwork';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

function ActionRow({ icon, label, onPress, color, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={20} color={color || colors.text} />
      <Text style={[styles.actionLabel, color ? { color } : null]}>{label}</Text>
      {disabled ? <ActivityIndicator size="small" color={colors.muted} /> : null}
    </Pressable>
  );
}

export default function SongActionsSheet({ song, visible, onClose }) {
  const library = useLibrary();
  const player = usePlayer();
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [newName, setNewName] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) {
      setShowPlaylists(false);
      setNewName('');
      setBusy(false);
    }
  }, [visible]);

  if (!song) return null;

  const liked = !!library.liked[song.id];
  const download = library.downloads[song.id];

  const handleDownload = async () => {
    if (!song.preview) {
      Alert.alert('Not available', 'This song has no playable preview to download.');
      return;
    }
    setBusy(true);
    try {
      const dir = new Directory(Paths.document, 'downloads');
      if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
      const dest = new File(dir, `${song.id}.m4a`);
      if (dest.exists) dest.delete();
      const file = await File.downloadFileAsync(song.preview, dest);
      library.addDownload(song, file.uri);
    } catch (e) {
      Alert.alert('Download failed', String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveDownload = () => {
    try {
      const file = new File(download.uri);
      if (file.exists) file.delete();
    } catch {
      // file may already be gone
    }
    library.removeDownload(song.id);
  };

  const createAndAdd = () => {
    const name = newName.trim();
    if (!name) return;
    const id = library.createPlaylist(name);
    library.addSongToPlaylist(id, song);
    setNewName('');
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Artwork uri={song.artwork} size={52} radius={10} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={styles.title}>
              {song.title}
            </Text>
            <Text numberOfLines={1} style={styles.artist}>
              {song.artist}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <ActionRow
          icon={liked ? 'heart' : 'heart-outline'}
          color={liked ? colors.like : undefined}
          label={liked ? 'Remove from Liked' : 'Add to Liked'}
          onPress={() => library.toggleLike(song)}
        />
        <ActionRow
          icon="play-forward"
          label="Play next"
          onPress={() => {
            player.playNext(song);
            onClose();
          }}
        />
        <ActionRow
          icon="list"
          label="Add to queue"
          onPress={() => {
            player.addToQueue(song);
            onClose();
          }}
        />
        <ActionRow
          icon={download ? 'trash-outline' : 'cloud-download-outline'}
          label={download ? 'Remove download' : busy ? 'Downloading…' : 'Download'}
          disabled={busy}
          onPress={download ? handleRemoveDownload : handleDownload}
        />
        <ActionRow
          icon="add-circle-outline"
          label="Add to playlist"
          onPress={() => setShowPlaylists((v) => !v)}
        />

        {showPlaylists ? (
          <View style={styles.playlistBox}>
            {library.playlists.length === 0 ? (
              <Text style={styles.hint}>No playlists yet. Create one below.</Text>
            ) : (
              library.playlists.map((p) => {
                const inPlaylist = p.songs.some((s) => s.id === song.id);
                return (
                  <Pressable
                    key={p.id}
                    style={styles.playlistRow}
                    onPress={() =>
                      inPlaylist
                        ? library.removeSongFromPlaylist(p.id, song.id)
                        : library.addSongToPlaylist(p.id, song)
                    }
                  >
                    <Ionicons
                      name={inPlaylist ? 'checkmark-circle' : 'add-circle-outline'}
                      size={18}
                      color={inPlaylist ? colors.accent : colors.muted}
                    />
                    <Text style={styles.playlistName} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text style={styles.playlistCount}>{p.songs.length}</Text>
                  </Pressable>
                );
              })
            )}
            <View style={styles.newRow}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="New playlist name"
                placeholderTextColor={colors.faint}
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={createAndAdd}
              />
              <Pressable onPress={createAndAdd} style={styles.createBtn} hitSlop={8}>
                <Ionicons name="arrow-up" size={16} color={colors.bg} />
              </Pressable>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
  },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  artist: { color: colors.muted, fontSize: 12, marginTop: 3 },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 18 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  actionLabel: { color: colors.text, fontSize: 14, fontWeight: '500', flex: 1 },
  playlistBox: {
    marginHorizontal: 18,
    marginBottom: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 14,
    padding: 8,
  },
  playlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 8,
  },
  playlistName: { color: colors.text, fontSize: 13, flex: 1 },
  playlistCount: { color: colors.faint, fontSize: 11 },
  hint: { color: colors.muted, fontSize: 12, padding: 10 },
  newRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.text,
    fontSize: 13,
  },
  createBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
