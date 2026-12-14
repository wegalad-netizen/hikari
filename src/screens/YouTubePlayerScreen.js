import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

function buildHtml(videoId) {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
  html, body { margin: 0; padding: 0; height: 100%; background: #000; overflow: hidden; }
  #player { position: absolute; top: 0; left: 0; right: 0; bottom: 0; }
  iframe { width: 100%; height: 100%; border: 0; }
</style>
</head>
<body>
<div id="player"></div>
<script>
  function post(msg) {
    try { window.ReactNativeWebView.postMessage(JSON.stringify(msg)); } catch (e) {}
  }
  var player;
  function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
      videoId: '${videoId}',
      playerVars: { autoplay: 1, controls: 1, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: function (e) { post({ type: 'ready' }); e.target.playVideo(); },
        onStateChange: function (e) { post({ type: 'state', state: e.data }); },
        onError: function (e) { post({ type: 'error', code: e.data }); }
      }
    });
  }
  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
</script>
</body>
</html>`;
}

function errorText(code) {
  switch (code) {
    case 2:
      return 'This video link is invalid.';
    case 5:
      return 'The video player could not start. Try again, or open it on YouTube.';
    case 100:
      return 'This video is private or was removed.';
    case 101:
    case 150:
      return "The owner doesn't allow this video to play outside YouTube.";
    default:
      return "This video can't be played here. Open it on YouTube instead.";
  }
}

export default function YouTubePlayerScreen({ route, navigation }) {
  const { video, related = [] } = route.params || {};
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [playerError, setPlayerError] = useState(null);
  const webviewRef = useRef(null);

  const html = useMemo(() => buildHtml(video.id), [video.id]);
  const playerHeight = Math.round((width * 9) / 16);
  const upNext = related.filter((item) => item.id !== video.id);

  useEffect(() => {
    if (!started || ready) return;
    const timer = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(timer);
  }, [started, ready]);

  useEffect(() => {
    setStarted(false);
    setReady(false);
    setSlow(false);
    setPlayerError(null);
  }, [video.id]);

  const openOnYouTube = () =>
    Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`).catch(() => {});

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.iconBtn}>
          <Ionicons name="chevron-down" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>YouTube</Text>
        <Pressable hitSlop={10} style={styles.iconBtn} onPress={openOnYouTube}>
          <Ionicons name="open-outline" size={19} color={colors.text} />
        </Pressable>
      </View>

      {started ? (
        <WebView
          ref={webviewRef}
          key={video.id}
          originWhitelist={['*']}
          source={{ html }}
          style={{ width, height: playerHeight, backgroundColor: '#000' }}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo
          setSupportMultipleWindows={false}
          javaScriptCanOpenWindowsAutomatically={false}
          onShouldStartLoadWithRequest={(request) => {
            const url = request.url || '';
            return (
              url.startsWith('http://') ||
              url.startsWith('https://') ||
              url.startsWith('about:') ||
              url.startsWith('data:')
            );
          }}
          onMessage={(event) => {
            try {
              const msg = JSON.parse(event.nativeEvent.data);
              if (msg.type === 'ready') setReady(true);
              if (msg.type === 'error') setPlayerError(msg.code || -1);
            } catch {
              // ignore malformed messages
            }
          }}
        />
      ) : (
        <Pressable style={{ width, height: playerHeight }} onPress={() => setStarted(true)}>
          <Image source={{ uri: video.artwork }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <View style={styles.thumbOverlay}>
            <View style={styles.bigPlay}>
              <Ionicons name="play" size={34} color="#fff" />
            </View>
            <Text style={styles.tapHint}>Tap to play</Text>
          </View>
        </Pressable>
      )}

      {started && !ready && !playerError ? (
        <View style={styles.statusRow}>
          <ActivityIndicator size="small" color={colors.muted} />
          <Text style={styles.statusText}>
            {slow ? 'Still loading… if nothing happens, open it on YouTube.' : 'Starting player…'}
          </Text>
        </View>
      ) : null}

      {playerError ? (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
          <Text style={styles.errorText}>{errorText(playerError)}</Text>
          <Pressable onPress={openOnYouTube} hitSlop={8}>
            <Text style={styles.errorLink}>Open in YouTube</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}>
        <Text style={styles.title}>{video.title}</Text>
        <Text style={styles.channel}>{video.channel}</Text>
        <View style={styles.badge}>
          <Ionicons name="logo-youtube" size={13} color="#FF4040" />
          <Text style={styles.badgeText}>Full song · played by YouTube's official player</Text>
        </View>

        {upNext.length ? (
          <>
            <Text style={styles.section}>Up next</Text>
            {upNext.map((item) => (
              <Pressable
                key={item.id}
                style={styles.row}
                onPress={() => navigation.replace('YouTubePlayer', { video: item, related })}
              >
                <View>
                  <Image source={{ uri: item.artwork }} style={styles.thumb} />
                  <View style={styles.thumbPlay}>
                    <Ionicons name="play" size={11} color="#fff" />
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
          </>
        ) : null}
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
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  iconBtn: { padding: 4 },
  topTitle: { color: colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  thumbOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bigPlay: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapHint: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '600' },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  statusText: { color: colors.muted, fontSize: 11.5, flex: 1 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,90,90,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,90,90,0.25)',
  },
  errorText: { color: colors.text, fontSize: 11.5, flex: 1, lineHeight: 16 },
  errorLink: { color: colors.accent, fontSize: 11.5, fontWeight: '700' },
  title: { color: colors.text, fontSize: 18, fontWeight: '800', paddingHorizontal: 16, marginTop: 14, lineHeight: 24 },
  channel: { color: colors.muted, fontSize: 12, paddingHorizontal: 16, marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    marginTop: 10,
  },
  badgeText: { color: colors.faint, fontSize: 10.5 },
  section: {
    color: colors.text,
    fontSize: 14.5,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 11,
    alignItems: 'center',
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
});
