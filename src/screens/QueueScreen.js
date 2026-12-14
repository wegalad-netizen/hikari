import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import EmptyState from '../components/EmptyState';
import { usePlayer } from '../store/PlayerContext';
import { colors } from '../theme';

export default function QueueScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const player = usePlayer();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn} hitSlop={10}>
          <Ionicons name="chevron-down" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Queue</Text>
        <Text style={styles.count}>{player.queue.length}</Text>
      </View>

      <FlatList
        data={player.queue}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, paddingTop: 8 }}
        ListEmptyComponent={
          <EmptyState
            icon="list-outline"
            title="Queue is empty"
            subtitle="Play a song and the songs after it will line up here."
          />
        }
        renderItem={({ item, index }) => {
          const active = index === player.index;
          return (
            <Pressable
              onPress={() => player.jumpTo(index)}
              style={[styles.row, active && styles.rowActive]}
            >
              <Text style={[styles.num, active && { color: colors.accent }]}>
                {active ? '♪' : index + 1}
              </Text>
              <Artwork uri={item.artwork} size={42} radius={8} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  numberOfLines={1}
                  style={[styles.songTitle, active && { color: colors.accent }]}
                >
                  {item.title}
                </Text>
                <Text numberOfLines={1} style={styles.songArtist}>
                  {item.artist}
                </Text>
              </View>
              <Pressable hitSlop={10} onPress={() => player.removeFromQueue(index)}>
                <Ionicons name="close" size={18} color={colors.muted} />
              </Pressable>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  count: { color: colors.muted, fontSize: 12, width: 34, textAlign: 'right' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  rowActive: { backgroundColor: 'rgba(255,196,107,0.07)' },
  num: { width: 18, color: colors.faint, fontSize: 11, textAlign: 'center' },
  songTitle: { color: colors.text, fontSize: 13.5, fontWeight: '600' },
  songArtist: { color: colors.muted, fontSize: 11, marginTop: 2 },
});
