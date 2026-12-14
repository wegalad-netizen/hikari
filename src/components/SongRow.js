import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Artwork from './Artwork';
import { colors } from '../theme';

export default function SongRow({ song, onPress, onMore, active, right }) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onMore}
      delayLongPress={350}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
    >
      <Artwork uri={song.artwork} size={48} radius={9} />
      <View style={styles.meta}>
        <Text numberOfLines={1} style={[styles.title, active && { color: colors.accent }]}>
          {song.title}
        </Text>
        <Text numberOfLines={1} style={styles.artist}>
          {active ? '▶  ' : ''}
          {song.artist}
        </Text>
      </View>
      {right}
      {onMore ? (
        <Pressable onPress={onMore} hitSlop={12} style={styles.more}>
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 7,
    gap: 12,
  },
  meta: { flex: 1, minWidth: 0 },
  title: { color: colors.text, fontSize: 14, fontWeight: '600' },
  artist: { color: colors.muted, fontSize: 12, marginTop: 3 },
  more: { padding: 4 },
});
