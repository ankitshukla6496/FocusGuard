import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fontSize, spacing } from '../utils/theme';

export default function FocusChart({ data, type = 'bar', label = '' }) {
  if (type === 'bar') {
    const maxVal = Math.max(...data.map((d) => d.value), 1);
    return (
      <View style={styles.container}>
        {label ? <Text style={styles.chartLabel}>{label}</Text> : null}
        <View style={styles.barChart}>
          {data.map((item, i) => (
            <View key={i} style={styles.barColumn}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${(item.value / maxVal) * 100}%`,
                      backgroundColor: item.color || colors.primary,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // Horizontal bars
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.chartLabel}>{label}</Text> : null}
      {data.map((item, i) => (
        <View key={i} style={styles.hBarRow}>
          <Text style={styles.hBarLabel}>{item.label}</Text>
          <View style={styles.hBarTrack}>
            <View
              style={[
                styles.hBarFill,
                {
                  width: `${(item.value / maxVal) * 100}%`,
                  backgroundColor: item.color || colors.primary,
                },
              ]}
            />
          </View>
          <Text style={styles.hBarValue}>{item.value}{item.unit || ''}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  chartLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    gap: 4,
  },
  barColumn: { flex: 1, alignItems: 'center' },
  barWrapper: {
    width: '70%',
    height: 100,
    justifyContent: 'flex-end',
  },
  bar: { width: '100%', borderRadius: 4, minHeight: 4 },
  barLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    marginTop: 4,
  },
  hBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  hBarLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '600',
    width: 40,
  },
  hBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  hBarFill: { height: '100%', borderRadius: 4 },
  hBarValue: {
    color: colors.text,
    fontSize: fontSize.xs,
    fontWeight: '700',
    width: 40,
    textAlign: 'right',
  },
});
