import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import { searchYouTube, YOUTUBE_API_KEY } from '../api/youtube';
import { colors } from '../theme';

export default function YouTubeSearchScreen({ route, navigation }) {
  const { query, title, publishedAfter, order } = route.params || {};
  const insets = useSafeAreaInsets();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    if (!YOUTUBE_API_KEY) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    searchYouTube(query, { publishedAfter, order })
      .then((res) => alive && setResults(res))
      .catch((e) => alive && setError(String(e?.message || e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [query, publishedAfter, order]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{title || 'YouTube'}</Text>
        <View style={{ width: 34 }} />
      </View>
      <Text style={styles.subtitle}>Full songs · YouTube's official player · 2020 → now</Text>

      {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : null}

      {!loading && !results.length ? (
        <EmptyState
          icon={error ? 'cloud-offline-outline' : 'logo-youtube'}
          title={error ? "Couldn't search YouTube" : 'No songs found'}
          subtitle={
            error ||
            (!YOUTUBE_API_KEY
              ? 'A YouTube API key is needed to search. You can still paste links in Search → YouTube.'
              : 'Try another search.')
          }
        />
      ) : null}

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        {results.map((item) => (
          <Pressable
            key={item.id}
            style={styles.row}
            onPress={() => navigation.navigate('YouTubePlayer', { video: item, related: results })}
          >
            <View>
              <Image source={{ uri: item.artwork }} style={styles.thumb} />
              <View style={styles.thumbPlay}>
                <Ionicons name="play" size={10} color="#fff" />
              </View>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={2} style={styles.rowTitle}>
                {item.title}
              </Text>
              <Text numberOfLines={1} style={styles.channel}>
                {item.channel}
              </Text>
            </View>
          </Pressable>
        ))}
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
  subtitle: { color: colors.muted, fontSize: 11, paddingHorizontal: 16, marginTop: 10, marginBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  thumb: { width: 96, height: 54, borderRadius: 8, backgroundColor: colors.surfaceAlt },
  thumbPlay: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 7,
    padding: 2,
  },
  rowTitle: { color: colors.text, fontSize: 12.5, fontWeight: '600', lineHeight: 17 },
  channel: { color: colors.muted, fontSize: 11, marginTop: 2 },
});
