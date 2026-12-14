import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SongRow from '../components/SongRow';
import SongActionsSheet from '../components/SongActionsSheet';
import EmptyState from '../components/EmptyState';
import { searchSongs } from '../api/catalog';
import { searchArchiveSongs } from '../api/archive';
import { usePlayer } from '../store/PlayerContext';
import { colors, gradients } from '../theme';

export default function CollectionScreen({ route, navigation }) {
  const { title, subtitle, term, emoji, gradientIndex = 0, source = 'audius' } = route.params || {};
  const insets = useSafeAreaInsets();
  const player = usePlayer();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    const fetcher = source === 'archive' ? searchArchiveSongs : searchSongs;
    fetcher(term || title, 50)
      .then((res) => alive && setSongs(res))
      .catch((e) => alive && setError(String(e?.message || e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [term, title, source]);

  const header = (
    <View>
      <LinearGradient
        colors={gradients.mix[gradientIndex % gradients.mix.length]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + 8 }]}
      >
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </Pressable>
        <Text style={styles.heroEmoji}>{emoji || '🎧'}</Text>
        <Text style={styles.heroTitle}>{title}</Text>
        {subtitle ? <Text style={styles.heroSubtitle}>{subtitle}</Text> : null}
        <View style={styles.heroActions}>
          <Pressable
            style={[styles.heroBtn, styles.heroBtnPrimary]}
            onPress={() => player.playSongs(songs, 0)}
          >
            <Ionicons name="play" size={16} color="#111" />
            <Text style={styles.heroBtnPrimaryText}>Play all</Text>
          </Pressable>
          <Pressable
            style={styles.heroBtn}
            onPress={() => player.playSongs(songs, Math.floor(Math.random() * songs.length))}
          >
            <Ionicons name="shuffle" size={16} color="#fff" />
            <Text style={styles.heroBtnText}>Shuffle</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );

  return (
    <View style={styles.root}>
      {loading ? (
        <>
          {header}
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.loadingText}>Finding songs…</Text>
          </View>
        </>
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          ListEmptyComponent={
            error ? (
              <EmptyState
                icon="cloud-offline-outline"
                title="Couldn't load this mix"
                subtitle="Check your internet connection and try again."
              />
            ) : (
              <EmptyState title="Nothing here yet" subtitle="Try another mix." />
            )
          }
          renderItem={({ item, index }) => (
            <SongRow
              song={item}
              active={player.current?.id === item.id}
              onPress={() => player.playSongs(songs, index)}
              onMore={() => setSelected(item)}
            />
          )}
        />
      )}
      <SongActionsSheet song={selected} visible={!!selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { paddingHorizontal: 16, paddingBottom: 20, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  back: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center', justifyContent: 'center' },
  heroEmoji: { fontSize: 34, marginTop: 16 },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.6, marginTop: 10 },
  heroSubtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 12.5, marginTop: 4 },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  heroBtnText: { color: '#fff', fontSize: 12.5, fontWeight: '700' },
  heroBtnPrimary: { backgroundColor: '#fff' },
  heroBtnPrimaryText: { color: '#111', fontSize: 12.5, fontWeight: '700' },
  loading: { alignItems: 'center', marginTop: 60, gap: 12 },
  loadingText: { color: colors.muted, fontSize: 12.5 },
});
