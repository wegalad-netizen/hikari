import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from './Artwork';
import { usePlayer } from '../store/PlayerContext';
import { colors, MINI_PLAYER_HEIGHT, radius, TAB_BAR_HEIGHT } from '../theme';

export default function MiniPlayer() {
  const { current, isPlaying, progress, togglePlay, next } = usePlayer();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  if (!current) return null;

  return (
    <Pressable
      onPress={() => navigation.navigate('Player')}
      style={[styles.wrap, { bottom: TAB_BAR_HEIGHT + insets.bottom + 8 }]}
    >
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <Artwork uri={current.artwork} size={40} radius={8} />
      <View style={styles.meta}>
        <Text numberOfLines={1} style={styles.title}>
          {current.title}
        </Text>
        <Text numberOfLines={1} style={styles.artist}>
          {current.artist}
        </Text>
      </View>
      <Pressable onPress={togglePlay} hitSlop={10} style={styles.btn}>
        <Ionicons name={isPlaying ? 'pause' : 'play'} size={22} color={colors.text} />
      </Pressable>
      <Pressable onPress={next} hitSlop={10} style={styles.btn}>
        <Ionicons name="play-skip-forward" size={18} color={colors.text} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: MINI_PLAYER_HEIGHT,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 10,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  progressTrack: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  progressFill: { height: 2, backgroundColor: colors.accent },
  meta: { flex: 1, minWidth: 0 },
  title: { color: colors.text, fontSize: 13, fontWeight: '700' },
  artist: { color: colors.muted, fontSize: 11, marginTop: 2 },
  btn: { padding: 4 },
});
