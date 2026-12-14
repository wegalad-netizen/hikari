import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../theme';

export default function Artwork({ uri, size = 48, radius = 10, style }) {
  const dims = { width: size, height: size, borderRadius: radius };
  if (!uri) {
    return (
      <View style={[styles.fallback, dims, style]}>
        <Ionicons name="musical-notes" size={Math.max(12, size * 0.38)} color={colors.faint} />
      </View>
    );
  }
  return <Image source={{ uri }} style={[dims, style]} />;
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
