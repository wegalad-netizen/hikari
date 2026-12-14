import React, { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLibrary } from '../store/LibraryContext';
import { aggregateListens } from '../utils/stats';
import { formatMinutes, startOfWeek } from '../utils/format';
import { colors, gradients } from '../theme';

function MenuRow({ icon, label, sublabel, onPress, danger }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}>
      <View style={[styles.menuIcon, danger && { backgroundColor: 'rgba(255,90,90,0.12)' }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuLabel, danger && { color: colors.danger }]}>{label}</Text>
        {sublabel ? <Text style={styles.menuSub}>{sublabel}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.faint} />
    </Pressable>
  );
}

export default function ProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const library = useLibrary();

  const weekAgg = useMemo(() => aggregateListens(library.listens, startOfWeek()), [library.listens]);
  const allAgg = useMemo(() => aggregateListens(library.listens, 0), [library.listens]);
  const topGenre = allAgg.genres[0]?.name || '—';

  const confirmClear = () => {
    Alert.alert('Clear listening history', 'This resets your stats, Ranks and Wrapped. Playlists and likes stay.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => library.clearListening() },
    ]);
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: 150 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileHeader}>
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatar}
        >
          <Text style={styles.avatarText}>H</Text>
        </LinearGradient>
        <Text style={styles.name}>Hikari listener</Text>
        <Text style={styles.tagline}>Your music, your stats</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatMinutes(weekAgg.totalSeconds)}</Text>
          <Text style={styles.statLabel}>This week</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatMinutes(allAgg.totalSeconds)}</Text>
          <Text style={styles.statLabel}>All time</Text>
        </View>
        <View style={styles.statCard}>
          <Text numberOfLines={1} style={styles.statValue}>
            {topGenre}
          </Text>
          <Text style={styles.statLabel}>Top genre</Text>
        </View>
      </View>

      <View style={styles.menu}>
        <MenuRow
          icon="sparkles"
          label="Wrapped"
          sublabel="Your listening, recapped"
          onPress={() => navigation.navigate('Wrapped')}
        />
        <MenuRow
          icon="heart"
          label="Liked songs"
          sublabel={`${library.likedCount} saved`}
          onPress={() => navigation.navigate('LikedSongs')}
        />
        <MenuRow
          icon="cloud-download-outline"
          label="Downloads"
          sublabel={`${library.downloadCount} on this device`}
          onPress={() => navigation.navigate('Downloads')}
        />
        <MenuRow
          icon="trash-outline"
          label="Clear listening history"
          sublabel="Resets stats, Ranks and Wrapped"
          danger
          onPress={confirmClear}
        />
        <MenuRow
          icon="information-circle-outline"
          label="About Hikari"
          onPress={() =>
            Alert.alert(
              'Hikari 1.0.0',
              'A music player inspired by hidara, built with Expo and React Native.\n\nStreams full songs from the Audius catalog, with offline downloads, playlists, lyrics, background playback and your own listening stats.'
            )
          }
        />
      </View>

      <Text style={styles.footer}>Hikari · made for your ears</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  profileHeader: { alignItems: 'center' },
  avatar: { width: 74, height: 74, borderRadius: 37, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '900' },
  name: { color: colors.text, fontSize: 19, fontWeight: '800', marginTop: 12 },
  tagline: { color: colors.muted, fontSize: 12, marginTop: 3 },
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 20 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { color: colors.text, fontSize: 15, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 10.5, marginTop: 4 },
  menu: { paddingHorizontal: 16, marginTop: 22, gap: 4 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { color: colors.text, fontSize: 14, fontWeight: '600' },
  menuSub: { color: colors.muted, fontSize: 11, marginTop: 2 },
  footer: { color: colors.faint, fontSize: 10.5, textAlign: 'center', marginTop: 26 },
});
