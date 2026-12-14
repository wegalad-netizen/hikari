import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Artwork from '../components/Artwork';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import { useLibrary } from '../store/LibraryContext';
import { aggregateListens, PERIODS } from '../utils/stats';
import { formatMinutes } from '../utils/format';
import { colors, gradients } from '../theme';

export default function WrappedScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { listens } = useLibrary();
  const [periodKey, setPeriodKey] = useState('week');

  const period = PERIODS.find((p) => p.key === periodKey) || PERIODS[0];
  const since = period.since();
  const agg = useMemo(() => aggregateListens(listens, since), [listens, since]);

  const hasData = agg.totalSeconds > 0;
  const topSong = agg.songs[0];
  const maxSongSeconds = topSong?.seconds || 1;
  const topArtist = agg.artists[0];

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={10}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Wrapped</Text>
          <View style={{ width: 34 }} />
        </View>

        <View style={styles.chips}>
          {PERIODS.map((p) => (
            <Chip key={p.key} label={p.label} active={periodKey === p.key} onPress={() => setPeriodKey(p.key)} />
          ))}
        </View>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroLabel}>{period.label.toUpperCase()} IN HIKARI</Text>
          <Text style={styles.heroMinutes}>{formatMinutes(agg.totalSeconds)}</Text>
          <Text style={styles.heroSub}>of listening</Text>
          {topArtist ? (
            <Text style={styles.heroArtist} numberOfLines={1}>
              Top artist · {topArtist.name}
            </Text>
          ) : null}
        </LinearGradient>

        {!hasData ? (
          <EmptyState
            icon="headset-outline"
            title="No listening in this period"
            subtitle="Play some songs and your Wrapped will fill up."
          />
        ) : (
          <>
            {topSong ? (
              <View style={styles.topSongCard}>
                <Artwork uri={topSong.song.artwork} size={64} radius={12} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.cardLabel}>MOST PLAYED</Text>
                  <Text numberOfLines={1} style={styles.cardTitle}>
                    {topSong.song.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.cardSub}>
                    {topSong.song.artist} · {formatMinutes(topSong.seconds)}
                  </Text>
                </View>
              </View>
            ) : null}

            <Text style={styles.sectionTitle}>Top songs</Text>
            {agg.songs.slice(0, 5).map((item, i) => (
              <View key={item.song.id} style={styles.songRow}>
                <Text style={styles.songRank}>{i + 1}</Text>
                <Artwork uri={item.song.artwork} size={40} radius={8} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text numberOfLines={1} style={styles.songTitle}>
                    {item.song.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.songArtist}>
                    {item.song.artist}
                  </Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${(item.seconds / maxSongSeconds) * 100}%` }]} />
                  </View>
                </View>
                <Text style={styles.songMinutes}>{formatMinutes(item.seconds)}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Top artists</Text>
            {agg.artists.slice(0, 3).map((artist, i) => (
              <View key={artist.name} style={styles.artistRow}>
                <View style={styles.artistAvatar}>
                  <Text style={styles.artistInitial}>{artist.name.slice(0, 1)}</Text>
                </View>
                <Text style={styles.artistName} numberOfLines={1}>
                  {artist.name}
                </Text>
                <Text style={styles.artistMinutes}>{formatMinutes(artist.seconds)}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Top genres</Text>
            <View style={styles.genreWrap}>
              {agg.genres.slice(0, 6).map((genre) => (
                <View key={genre.name} style={styles.genreChip}>
                  <Text style={styles.genreName}>{genre.name}</Text>
                  <Text style={styles.genreMinutes}>{formatMinutes(genre.seconds)}</Text>
                </View>
              ))}
            </View>
          </>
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
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 14, flexWrap: 'wrap' },
  hero: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 24,
    padding: 22,
    minHeight: 170,
    justifyContent: 'center',
  },
  heroLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.4 },
  heroMinutes: { color: '#fff', fontSize: 44, fontWeight: '900', letterSpacing: -1.5, marginTop: 10 },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '600', marginTop: -4 },
  heroArtist: { color: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '600', marginTop: 14 },
  topSongCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 18,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 12,
  },
  cardLabel: { color: colors.accent, fontSize: 9.5, fontWeight: '800', letterSpacing: 1.1 },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 3 },
  cardSub: { color: colors.muted, fontSize: 11.5, marginTop: 2 },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 8,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  songRank: { color: colors.faint, fontSize: 12, fontWeight: '700', width: 16 },
  songTitle: { color: colors.text, fontSize: 13, fontWeight: '600' },
  songArtist: { color: colors.muted, fontSize: 11, marginTop: 1 },
  songMinutes: { color: colors.muted, fontSize: 11 },
  barTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.surfaceAlt,
    marginTop: 5,
    overflow: 'hidden',
  },
  barFill: { height: 3, borderRadius: 2, backgroundColor: colors.accent },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  artistAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artistInitial: { color: colors.accent, fontSize: 15, fontWeight: '800' },
  artistName: { color: colors.text, fontSize: 13.5, fontWeight: '600', flex: 1 },
  artistMinutes: { color: colors.muted, fontSize: 11.5 },
  genreWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 },
  genreChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  genreName: { color: colors.text, fontSize: 12, fontWeight: '600' },
  genreMinutes: { color: colors.muted, fontSize: 10.5 },
});
