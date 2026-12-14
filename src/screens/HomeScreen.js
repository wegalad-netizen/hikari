import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import SectionHeader from '../components/SectionHeader';
import SongRow from '../components/SongRow';
import { MIXES } from '../data/mixes';
import { useLibrary } from '../store/LibraryContext';
import { usePlayer } from '../store/PlayerContext';
import { trendingSongs } from '../api/catalog';
import { aggregateListens } from '../utils/stats';
import { greeting } from '../utils/format';
import { colors, gradients } from '../theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { recents, listens } = useLibrary();
  const player = usePlayer();

  const topSongs = React.useMemo(
    () =>
      aggregateListens(listens, 0)
        .songs.slice(0, 5)
        .map((x) => x.song),
    [listens]
  );

  const [fresh, setFresh] = React.useState([]);
  React.useEffect(() => {
    let alive = true;
    trendingSongs(12)
      .then((res) => alive && setFresh(res))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 150 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.date}>{dateLabel}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>H</Text>
        </View>
      </View>

      {recents.length > 0 ? (
        <>
          <SectionHeader title="Recently played" actionLabel="Clear?" style={{ marginTop: 20 }} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hRow}
          >
            {recents.slice(0, 10).map((song) => (
              <Pressable
                key={song.id}
                style={styles.recentCard}
                onPress={() => player.playSong(song)}
              >
                <Artwork uri={song.artwork} size={116} radius={14} />
                <Text numberOfLines={1} style={styles.recentTitle}>
                  {song.title}
                </Text>
                <Text numberOfLines={1} style={styles.recentArtist}>
                  {song.artist}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}

      <SectionHeader title="Made for you" style={{ marginTop: recents.length ? 18 : 26 }} />
      <View style={styles.grid}>
        {MIXES.map((mix, i) => (
          <Pressable
            key={mix.id}
            style={styles.mixPressable}
            onPress={() => {
              if (mix.youtube) {
                navigation.navigate('YouTubeSearch', {
                  query: mix.term,
                  title: mix.title,
                  publishedAfter: mix.publishedAfter,
                  order: mix.order,
                });
                return;
              }
              navigation.navigate('Collection', {
                title: mix.title,
                subtitle: mix.subtitle,
                term: mix.term,
                emoji: mix.emoji,
                gradientIndex: i,
              });
            }}
          >
            <LinearGradient
              colors={gradients.mix[i % gradients.mix.length]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mixCard}
            >
              <Text style={styles.mixEmoji}>{mix.emoji}</Text>
              <View>
                <Text style={styles.mixTitle}>{mix.title}</Text>
                <Text style={styles.mixSubtitle}>{mix.subtitle}</Text>
              </View>
            </LinearGradient>
          </Pressable>
        ))}
      </View>

      {fresh.length > 0 ? (
        <>
          <SectionHeader title="Fresh this week" actionLabel="Play all" onAction={() => player.playSongs(fresh, 0)} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hRow}
          >
            {fresh.map((song, i) => (
              <Pressable key={song.id} style={styles.recentCard} onPress={() => player.playSongs(fresh, i)}>
                <Artwork uri={song.artwork} size={116} radius={14} />
                <Text numberOfLines={1} style={styles.recentTitle}>
                  {song.title}
                </Text>
                <Text numberOfLines={1} style={styles.recentArtist}>
                  {song.artist}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}

      {topSongs.length > 0 ? (
        <>
          <SectionHeader title="On repeat" actionLabel="Play all" onAction={() => player.playSongs(topSongs, 0)} />
          {topSongs.map((song, i) => (
            <SongRow
              key={song.id}
              song={song}
              active={player.current?.id === song.id}
              onPress={() => player.playSongs(topSongs, i)}
            />
          ))}
        </>
      ) : (
        <View style={styles.hintBox}>
          <Ionicons name="sparkles-outline" size={18} color={colors.muted} />
          <Text style={styles.hint}>
            Play something and your listening stats will appear here.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  greeting: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  date: { color: colors.muted, fontSize: 12.5, marginTop: 4 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#1A1206', fontWeight: '800', fontSize: 16 },
  hRow: { paddingHorizontal: 16, gap: 12 },
  recentCard: { width: 116 },
  recentTitle: { color: colors.text, fontSize: 12.5, fontWeight: '600', marginTop: 8 },
  recentArtist: { color: colors.muted, fontSize: 11, marginTop: 2 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  mixPressable: { width: '47%' },
  mixCard: {
    height: 118,
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
  },
  mixEmoji: { fontSize: 24 },
  mixTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  mixSubtitle: { color: 'rgba(255,255,255,0.82)', fontSize: 11, marginTop: 2 },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 20,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  hint: { color: colors.muted, fontSize: 12.5, flex: 1 },
});
