import React, { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { File } from 'expo-file-system';
import EmptyState from '../components/EmptyState';
import SongRow from '../components/SongRow';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

export default function DownloadsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const library = useLibrary();
  const player = usePlayer();

  const entries = useMemo(() => Object.entries(library.downloads).map(([id, d]) => ({ id, ...d })), [library.downloads]);
  const songs = useMemo(() => entries.map((e) => e.song), [entries]);

  const remove = (entry) => {
    Alert.alert('Remove download', `Delete “${entry.song.title}” from your phone?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          try {
            const file = new File(entry.uri);
            if (file.exists) file.delete();
          } catch {
            // ignore missing file
          }
          library.removeDownload(entry.id);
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
          <Text style={styles.title}>Downloads</Text>
          <View style={{ width: 34 }} />
        </View>
        <Text style={styles.subtitle}>Saved on this device, plays without internet.</Text>

        {entries.length ? (
          entries.map((entry, i) => (
            <SongRow
              key={entry.id}
              song={entry.song}
              active={player.current?.id === entry.song.id}
              onPress={() => player.playSongs(songs, i)}
              right={
                <Pressable onPress={() => remove(entry)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={17} color={colors.danger} />
                </Pressable>
              }
            />
          ))
        ) : (
          <EmptyState
            icon="cloud-download-outline"
            title="No downloads yet"
            subtitle="Open a song's ••• menu and tap Download to keep it offline."
          />
        )}
      </ScrollView>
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
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: 12, paddingHorizontal: 16, marginTop: 10, marginBottom: 6 },
});
