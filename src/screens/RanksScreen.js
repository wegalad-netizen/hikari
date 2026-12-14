import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Chip from '../components/Chip';
import { useLibrary } from '../store/LibraryContext';
import { aggregateListens, secondsForBoard } from '../utils/stats';
import { seededNumber, startOfWeek } from '../utils/format';
import { colors } from '../theme';

const FRIENDS = ['Amaya', 'Kavi', 'Nethmi', 'Dinuka', 'Sade', 'Ruvi'];
const AVATAR_COLORS = ['#FF8A5C', '#7C5CFF', '#14B8A6', '#F59E0B', '#8B5CF6', '#0EA5E9'];

const PERIODS = [
  { key: 'week', label: 'This week', since: () => startOfWeek() },
  { key: 'all', label: 'All time', since: () => 0 },
  { key: 'day', label: 'Last 24h', since: () => Date.now() - 24 * 3600 * 1000 },
];

function Avatar({ name, color, size = 46, you }) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        you && { borderWidth: 2, borderColor: colors.text },
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.36 }]}>{you ? 'Y' : name.slice(0, 1)}</Text>
    </View>
  );
}

function PodiumEntry({ entry, rank }) {
  const heights = { 1: 78, 2: 58, 3: 44 };
  return (
    <View style={styles.podiumCol}>
      <Avatar name={entry.name} color={entry.color} size={rank === 1 ? 58 : 46} you={entry.you} />
      <Text numberOfLines={1} style={[styles.podiumName, entry.you && { color: colors.accent }]}>
        {entry.name}
      </Text>
      <Text style={styles.podiumMinutes}>{entry.minutes} min</Text>
      <View
        style={[
          styles.podiumBlock,
          { height: heights[rank] || 40 },
          rank === 1 && styles.podiumBlockFirst,
          entry.you && { borderWidth: 1, borderColor: colors.accent },
        ]}
      >
        <Text style={styles.podiumRank}>{rank}</Text>
      </View>
    </View>
  );
}

export default function RanksScreen() {
  const insets = useSafeAreaInsets();
  const { listens } = useLibrary();
  const [period, setPeriod] = useState('week');
  const [board, setBoard] = useState('overall');

  const boards = useMemo(() => {
    const topGenres = aggregateListens(listens, 0).genres.slice(0, 3).map((g) => g.name);
    return [
      { key: 'overall', label: 'Overall' },
      { key: 'after-midnight', label: 'After midnight' },
      ...topGenres.map((g) => ({ key: g, label: g })),
    ];
  }, [listens]);

  const entries = useMemo(() => {
    const since = (PERIODS.find((p) => p.key === period) || PERIODS[0]).since();
    const yourMinutes = Math.round(secondsForBoard(listens, since, board) / 60);
    const scale = board === 'after-midnight' ? 0.35 : 1;
    const people = FRIENDS.map((name, i) => ({
      name,
      minutes: Math.round(scale * (25 + seededNumber(`${name}|${board}|${period}`) * 320)),
      color: AVATAR_COLORS[i % AVATAR_COLORS.length],
      you: false,
    }));
    people.push({ name: 'You', minutes: yourMinutes, color: colors.accent, you: true });
    return people.sort((a, b) => b.minutes - a.minutes || (b.you ? 1 : 0) - (a.you ? 1 : 0));
  }, [listens, board, period]);

  const podium = [entries[1], entries[0], entries[2]];
  const rest = entries.slice(3);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 150 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Ranks</Text>
      <Text style={styles.subtitle}>Who listened the most</Text>

      <View style={styles.chipRow}>
        {PERIODS.map((p) => (
          <Chip key={p.key} label={p.label} active={period === p.key} onPress={() => setPeriod(p.key)} />
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {boards.map((b) => (
          <Chip key={b.key} label={b.label} active={board === b.key} onPress={() => setBoard(b.key)} />
        ))}
      </ScrollView>

      <View style={styles.podium}>
        {podium.map((entry, i) =>
          entry ? <PodiumEntry key={entry.name} entry={entry} rank={i === 1 ? 1 : i === 0 ? 2 : 3} /> : <View key={i} style={{ flex: 1 }} />
        )}
      </View>

      <View style={styles.list}>
        {rest.map((entry, i) => (
          <View key={entry.name} style={[styles.row, entry.you && styles.rowYou]}>
            <Text style={styles.rank}>{i + 4}</Text>
            <Avatar name={entry.name} color={entry.color} size={34} you={entry.you} />
            <Text style={[styles.name, entry.you && { color: colors.accent, fontWeight: '800' }]}>
              {entry.name}
              {entry.you ? '  ·  you' : ''}
            </Text>
            <Text style={styles.minutes}>{entry.minutes} min</Text>
          </View>
        ))}
      </View>

      <Text style={styles.footnote}>
        Friends are sample profiles for now. Your own minutes are real, counted from what you
        listened to in Hikari.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6, paddingHorizontal: 16 },
  subtitle: { color: colors.muted, fontSize: 12.5, paddingHorizontal: 16, marginTop: 3 },
  chipRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 12 },
  podium: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    marginTop: 26,
    gap: 10,
  },
  podiumCol: { flex: 1, alignItems: 'center' },
  podiumName: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 8, maxWidth: '100%' },
  podiumMinutes: { color: colors.muted, fontSize: 10.5, marginTop: 2 },
  podiumBlock: {
    width: '100%',
    marginTop: 8,
    backgroundColor: colors.surfaceAlt,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  podiumBlockFirst: { backgroundColor: colors.surfaceHigh },
  podiumRank: { color: colors.text, fontSize: 16, fontWeight: '800' },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#111', fontWeight: '800' },
  list: { paddingHorizontal: 16, marginTop: 18 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  rowYou: { backgroundColor: colors.accentSoft },
  rank: { color: colors.faint, fontSize: 12, fontWeight: '700', width: 20 },
  name: { color: colors.text, fontSize: 13.5, fontWeight: '600', flex: 1 },
  minutes: { color: colors.muted, fontSize: 12 },
  footnote: {
    color: colors.faint,
    fontSize: 10.5,
    lineHeight: 15,
    paddingHorizontal: 26,
    marginTop: 18,
  },
});
