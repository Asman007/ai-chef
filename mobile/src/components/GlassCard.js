import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS, SHADOWS } from '../theme';

export default function GlassCard({ children, style }) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.backgroundCard,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.premium,
  },
});
