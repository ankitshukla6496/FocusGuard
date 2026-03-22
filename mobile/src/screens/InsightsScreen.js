import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../utils/theme';
import { weeklyData, hourlyData, insights } from '../data/mockInsights';
import FocusChart from '../components/FocusChart';

export default function InsightsScreen() {
  const barData = weeklyData.map((d) => ({
    label: d.day,
    value: d.focusHours,
    color: d.focusHours > 5 ? colors.accent : d.focusHours > 3 ? colors.primary : colors.warning,
  }));

  const hourlyBarData = hourlyData.map((d) => ({
    label: d.hour,
    value: d.score,
    color: d.score > 80 ? colors.accent : d.score > 60 ? colors.primary : colors.warning,
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Insights</Text>
          <Text style={styles.subtitle}>AI-powered focus analytics</Text>
        </View>

        {/* Weekly Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Focus Hours</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.accent }]}>31.0h</Text>
              <Text style={styles.summaryLabel}>Total Focus</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>4.4h</Text>
              <Text style={styles.summaryLabel}>Daily Avg</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.warning }]}>68</Text>
              <Text style={styles.summaryLabel}>Distractions</Text>
            </View>
          </View>
          <FocusChart data={barData} type="bar" />
        </View>

        {/* Hourly Pattern */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Focus Score by Hour</Text>
          <Text style={styles.cardSubtitle}>Today's pattern</Text>
          <FocusChart data={hourlyBarData} type="bar" />
        </View>

        {/* AI Insights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Insights</Text>
          {insights.map((insight) => (
            <View key={insight.id} style={styles.insightCard}>
              <View style={[styles.insightIcon, { backgroundColor: `${insight.color}15` }]}>
                <Ionicons name={insight.icon} size={20} color={insight.color} />
              </View>
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>{insight.title}</Text>
                <Text style={styles.insightDesc}>{insight.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Eye Strain */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Eye Health</Text>
          <View style={styles.eyeStats}>
            <View style={styles.eyeStatRow}>
              <Ionicons name="eye" size={16} color={colors.primary} />
              <Text style={styles.eyeStatLabel}>Avg Blink Rate</Text>
              <Text style={styles.eyeStatValue}>14/min</Text>
              <View style={[styles.eyeStatusDot, { backgroundColor: colors.accent }]} />
            </View>
            <View style={styles.eyeStatRow}>
              <Ionicons name="time" size={16} color={colors.warning} />
              <Text style={styles.eyeStatLabel}>Screen Time Today</Text>
              <Text style={styles.eyeStatValue}>6h 23m</Text>
              <View style={[styles.eyeStatusDot, { backgroundColor: colors.warning }]} />
            </View>
            <View style={styles.eyeStatRow}>
              <Ionicons name="refresh" size={16} color={colors.accent} />
              <Text style={styles.eyeStatLabel}>20-20-20 Breaks</Text>
              <Text style={styles.eyeStatValue}>4 of 8</Text>
              <View style={[styles.eyeStatusDot, { backgroundColor: colors.warning }]} />
            </View>
            <View style={styles.eyeStatRow}>
              <Ionicons name="resize" size={16} color={colors.primary} />
              <Text style={styles.eyeStatLabel}>Avg Screen Distance</Text>
              <Text style={styles.eyeStatValue}>~22 in</Text>
              <View style={[styles.eyeStatusDot, { backgroundColor: colors.accent }]} />
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  subtitle: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: 4 },
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', marginBottom: 2 },
  cardSubtitle: { color: colors.textMuted, fontSize: fontSize.xs, marginBottom: spacing.sm },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
    paddingVertical: spacing.sm,
  },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: fontSize.xl, fontWeight: '800' },
  summaryLabel: { color: colors.textMuted, fontSize: fontSize.xs, fontWeight: '600', marginTop: 2 },
  section: { paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightContent: { flex: 1 },
  insightTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  insightDesc: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 2 },
  eyeStats: { gap: spacing.sm, marginTop: spacing.sm },
  eyeStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyeStatLabel: { flex: 1, color: colors.textSecondary, fontSize: fontSize.sm },
  eyeStatValue: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700' },
  eyeStatusDot: { width: 8, height: 8, borderRadius: 4 },
});
