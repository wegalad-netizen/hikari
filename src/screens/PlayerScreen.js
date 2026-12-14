import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import EmptyState from '../components/EmptyState';
import SeekBar from '../components/SeekBar';
import Sheet from '../components/Sheet';
import SongActionsSheet from '../components/SongActionsSheet';
import { fetchLyrics } from '../api/lyrics';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { formatTime } from '../utils/format';
import { colors, gradients } from '../theme';

export default function PlayerScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const player = usePlayer();
  const library = useLibrary();
  const [actionsOpen, setActionsOpen] = useState(false);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [lyrics, setLyrics] = useState(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);

  const current = player.current;

  useEffect(() => {
    if (!lyricsOpen || !current) return;
    let alive = true;
    setLyricsLoading(true);
    setLyrics(null);
    fetchLyrics(current).then((text) => {
      if (!alive) return;
      setLyrics(text);
      setLyricsLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [lyricsOpen, current?.id]);

  if (!current) {
    return (
      <View style={[styles.emptyRoot, { paddingTop: insets.top + 40 }]}>
        <EmptyState
          icon="musical-notes-outline"
          title="Nothing playing"
          subtitle="Pick a song and it will show up here."
        />
        <Pressable onPress={() => navigation.goBack()} style={styles.emptyBack}>
          <Text style={styles.emptyBackText}>Close</Text>
        </Pressable>
      </View>
    );
  }

  const liked = !!library.liked[current.id];
  const artSize = Math.min(width - 76, height * 0.4, 330);
  const maxDuration = player.duration || current.duration || 0;

  return (
    <View style={styles.root}>
      {current.artwork ? (
        <Image source={{ uri: current.artwork }} style={StyleSheet.absoluteFill} blurRadius={55} />
      ) : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(7,7,11,0.78)' }]} />
      <LinearGradient colors={gradients.playerBackdrop} style={StyleSheet.absoluteFill} />

      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 6,
          paddingBottom: insets.bottom + 12,
        }}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
            <Ionicons name="chevron-down" size={26} color={colors.text} />
          </Pressable>
          <Text style={styles.topLabel}>NOW PLAYING</Text>
          <Pressable onPress={() => setActionsOpen(true)} hitSlop={10}>
            <Ionicons name="ellipsis-horizontal" size={22} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.body}>
          <View style={styles.artWrap}>
            <Artwork uri={current.artwork} size={artSize} radius={22} style={styles.artShadow} />
          </View>

          <View>
            <View style={styles.titleRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={styles.title}>
                  {current.title}
                </Text>
                <Text numberOfLines={1} style={styles.artist}>
                  {current.artist}
                </Text>
              </View>
              <Pressable onPress={() => library.toggleLike(current)} hitSlop={10}>
                <Ionicons
                  name={liked ? 'heart' : 'heart-outline'}
                  size={26}
                  color={liked ? colors.like : colors.text}
                />
              </Pressable>
            </View>

            <View style={{ marginTop: 18 }}>
              <SeekBar value={player.position} max={maxDuration} onSeek={player.seekTo} />
              <View style={styles.timeRow}>
                <Text style={styles.time}>{formatTime(player.position)}</Text>
                <Text style={styles.time}>{formatTime(maxDuration)}</Text>
              </View>
            </View>

            <View style={styles.controls}>
              <Pressable onPress={player.toggleShuffle} hitSlop={8}>
                <Ionicons
                  name="shuffle"
                  size={22}
                  color={player.shuffle ? colors.accent : colors.muted}
                />
              </Pressable>
              <Pressable onPress={player.prev} hitSlop={8}>
                <Ionicons name="play-skip-back" size={28} color={colors.text} />
              </Pressable>
              <Pressable onPress={player.togglePlay} style={styles.playCircle}>
                <Ionicons name={player.isPlaying ? 'pause' : 'play'} size={30} color="#111" />
              </Pressable>
              <Pressable onPress={player.next} hitSlop={8}>
                <Ionicons name="play-skip-forward" size={28} color={colors.text} />
              </Pressable>
              <Pressable onPress={player.cycleRepeat} hitSlop={8}>
                <View>
                  <Ionicons
                    name="repeat"
                    size={22}
                    color={player.repeat !== 'off' ? colors.accent : colors.muted}
                  />
                  {player.repeat === 'one' ? <Text style={styles.repeatOne}>1</Text> : null}
                </View>
              </Pressable>
            </View>

            <View style={styles.bottomRow}>
              <Pressable style={styles.bottomBtn} onPress={() => setLyricsOpen(true)}>
                <Ionicons name="text" size={18} color={colors.muted} />
                <Text style={styles.bottomText}>Lyrics</Text>
              </Pressable>
              <Pressable style={styles.bottomBtn} onPress={() => navigation.navigate('Queue')}>
                <Ionicons name="list" size={19} color={colors.muted} />
                <Text style={styles.bottomText}>Queue</Text>
              </Pressable>
              <Pressable style={styles.bottomBtn} onPress={() => setActionsOpen(true)}>
                <Ionicons name="add-circle-outline" size={19} color={colors.muted} />
                <Text style={styles.bottomText}>More</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <SongActionsSheet song={current} visible={actionsOpen} onClose={() => setActionsOpen(false)} />

      <Sheet visible={lyricsOpen} onClose={() => setLyricsOpen(false)}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <Text style={styles.lyricsTitle}>Lyrics</Text>
          <Text style={styles.lyricsSong} numberOfLines={1}>
            {current.title} · {current.artist}
          </Text>
        </View>
        <ScrollView style={{ maxHeight: 430 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}>
          {lyricsLoading ? (
            <ActivityIndicator color={colors.accent} style={{ marginVertical: 30 }} />
          ) : (
            <Text style={styles.lyricsText}>
              {lyrics || 'No lyrics found for this song.'}
            </Text>
          )}
        </ScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  emptyRoot: { flex: 1, backgroundColor: colors.bg },
  emptyBack: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 999,
  },
  emptyBackText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  topLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  body: { flex: 1, justifyContent: 'space-evenly', paddingHorizontal: 24 },
  artWrap: { alignItems: 'center' },
  artShadow: {
    elevation: 14,
    shadowColor: '#000',
    shadowOpacity: 0.55,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  artist: { color: colors.muted, fontSize: 13, marginTop: 4 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  time: { color: colors.faint, fontSize: 10.5, fontVariant: ['tabular-nums'] },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingHorizontal: 4,
  },
  playCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOne: {
    position: 'absolute',
    right: -5,
    top: -3,
    color: colors.accent,
    fontSize: 8,
    fontWeight: '900',
  },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 18 },
  bottomBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  bottomText: { color: colors.muted, fontSize: 11.5, fontWeight: '600' },
  lyricsTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  lyricsSong: { color: colors.muted, fontSize: 12, marginTop: 3 },
  lyricsText: { color: colors.text, fontSize: 14, lineHeight: 23 },
});
