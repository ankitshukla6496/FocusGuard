import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../utils/theme';

export default function SessionTimer({ sessionDuration = 0, focusRatio = 100 }) {
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Ionicons name="time-outline" size={16} color={colors.textMuted} />
        <Text style={styles.label}>Session</Text>
        <Text style={styles.time}>{formatTime(sessionDuration)}</Text>
      </View>
      <View style={styles.ratioContainer}>
        <View style={styles.ratioBar}>
          <View style={[styles.ratioFill, { width: `${focusRatio}%` }]} />
        </View>
        <Text style={styles.ratioText}>{focusRatio}% focused</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  label: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '600' },
  time: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginLeft: 'auto',
  },
  ratioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ratioBar: {
    flex: 1,
    height: 6,
    backgroundColor: colors.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  ratioFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  ratioText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: '600',
    minWidth: 70,
    textAlign: 'right',
  },
});
