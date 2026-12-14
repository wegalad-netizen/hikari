import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

/**
 * Minimal draggable/tappable seek bar built on PanResponder (no native deps).
 * onSeek is called once with the final value on release.
 */
export default function SeekBar({
  value = 0,
  max = 0,
  onSeek,
  color = colors.text,
  trackColor = 'rgba(255,255,255,0.18)',
  height = 4,
  thumb = true,
}) {
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState(null);
  const widthRef = useRef(0);
  widthRef.current = width;
  const maxRef = useRef(0);
  maxRef.current = max || 0;
  const startRef = useRef(0);
  const onSeekRef = useRef(onSeek);
  onSeekRef.current = onSeek;

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          const w = widthRef.current || 1;
          const x = Math.max(0, Math.min(e.nativeEvent.locationX, w));
          const v = (x / w) * maxRef.current;
          startRef.current = v;
          setDrag(v);
        },
        onPanResponderMove: (e, g) => {
          const w = widthRef.current || 1;
          const v = Math.max(
            0,
            Math.min(startRef.current + (g.dx / w) * maxRef.current, maxRef.current)
          );
          setDrag(v);
        },
        onPanResponderRelease: (e, g) => {
          const w = widthRef.current || 1;
          const v = Math.max(
            0,
            Math.min(startRef.current + (g.dx / w) * maxRef.current, maxRef.current)
          );
          setDrag(null);
          if (onSeekRef.current) onSeekRef.current(v);
        },
        onPanResponderTerminate: () => setDrag(null),
      }),
    []
  );

  const shown = drag != null ? drag : value;
  const pct = maxRef.current > 0 ? Math.max(0, Math.min(1, shown / maxRef.current)) : 0;

  return (
    <View
      style={styles.hit}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      {...responder.panHandlers}
    >
      <View style={[styles.track, { height, backgroundColor: trackColor }]}>
        <View
          style={[styles.fill, { height, backgroundColor: color, width: `${pct * 100}%` }]}
        />
      </View>
      {thumb ? (
        <View
          style={[
            styles.thumb,
            {
              backgroundColor: color,
              left: Math.max(0, pct * width - 6),
              top: 12 - 6,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hit: { height: 24, justifyContent: 'center' },
  track: { borderRadius: 2, overflow: 'hidden', width: '100%' },
  fill: { borderRadius: 2 },
  thumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
