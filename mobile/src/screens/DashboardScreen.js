import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../utils/theme';
import socket from '../utils/socket';
import FocusScoreRing from '../components/FocusScoreRing';
import SessionTimer from '../components/SessionTimer';

export default function DashboardScreen({ navigation }) {
  const [connected, setConnected] = useState(socket.connected);
  const [laptopConnected, setLaptopConnected] = useState(false);
  const [metrics, setMetrics] = useState({
    status: 'waiting',
    focusScore: 0,
    focusTime: 0,
    distractedTime: 0,
    awayTime: 0,
    distractionCount: 0,
    focusRatio: 100,
    sessionDuration: 0,
  });

  useEffect(() => {
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('laptop_disconnected', () => setLaptopConnected(false));

    socket.on('focus_update', (data) => {
      setLaptopConnected(true);
      setMetrics(data);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('focus_update');
      socket.off('laptop_disconnected');
    };
  }, []);

  const statusConfig = {
    focused: { color: colors.accent, icon: 'checkmark-circle', label: 'Focused' },
    distracted: { color: colors.warning, icon: 'eye-off', label: 'Distracted' },
    away: { color: colors.danger, icon: 'walk', label: 'Away' },
    stranger: { color: colors.danger, icon: 'person-remove', label: 'Stranger!' },
    waiting: { color: colors.textMuted, icon: 'hourglass', label: 'Waiting...' },
  };

  const currentStatus = statusConfig[metrics.status] || statusConfig.waiting;

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>FocusGuard <Text style={{ color: colors.primary }}>AI</Text></Text>
            <View style={styles.connectionRow}>
              <View style={[styles.dot, { backgroundColor: connected ? colors.accent : colors.danger }]} />
              <Text style={styles.connectionText}>
                {!connected ? 'Disconnected' : !laptopConnected ? 'Waiting for laptop...' : 'Monitoring'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.liveButton}
            onPress={() => navigation.navigate('Live View')}
          >
            <Ionicons name="videocam" size={16} color={colors.primary} />
            <Text style={styles.liveButtonText}>Live</Text>
          </TouchableOpacity>
        </View>

        {/* Focus Score */}
        <View style={styles.scoreSection}>
          <FocusScoreRing score={metrics.focusScore} size={160} strokeWidth={12} />
          <View style={[styles.statusBadge, { backgroundColor: `${currentStatus.color}15` }]}>
            <Ionicons name={currentStatus.icon} size={16} color={currentStatus.color} />
            <Text style={[styles.statusText, { color: currentStatus.color }]}>
              {currentStatus.label}
            </Text>
          </View>
        </View>

        {/* Session Timer */}
        <View style={styles.section}>
          <SessionTimer
            sessionDuration={metrics.sessionDuration}
            focusRatio={metrics.focusRatio}
          />
        </View>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(0,229,160,0.12)' }]}>
              <Ionicons name="time" size={20} color={colors.accent} />
            </View>
            <Text style={styles.statValue}>{formatDuration(metrics.focusTime)}</Text>
            <Text style={styles.statLabel}>Focus Time</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(255,184,77,0.12)' }]}>
              <Ionicons name="eye-off" size={20} color={colors.warning} />
            </View>
            <Text style={styles.statValue}>{metrics.distractionCount}</Text>
            <Text style={styles.statLabel}>Distractions</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(255,71,87,0.12)' }]}>
              <Ionicons name="walk" size={20} color={colors.danger} />
            </View>
            <Text style={styles.statValue}>{formatDuration(metrics.awayTime)}</Text>
            <Text style={styles.statLabel}>Away Time</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(26,159,255,0.12)' }]}>
              <Ionicons name="analytics" size={20} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>{metrics.focusRatio}%</Text>
            <Text style={styles.statLabel}>Efficiency</Text>
          </View>
        </View>

        {/* AI Tip */}
        <View style={styles.tipCard}>
          <Ionicons name="sparkles" size={18} color={colors.primary} />
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>AI Insight</Text>
            <Text style={styles.tipText}>
              {metrics.focusScore > 70
                ? 'Great focus! You\'re in the zone. Keep it up!'
                : metrics.focusScore > 40
                ? 'Focus is moderate. Try closing unnecessary tabs to reduce distractions.'
                : metrics.status === 'away'
                ? 'You\'ve been away. Your screen is still active — consider locking it.'
                : 'Focus is low. Consider taking a 5-minute break to reset.'}
            </Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  connectionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  connectionText: { color: colors.textMuted, fontSize: fontSize.sm },
  liveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(26,159,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(26,159,255,0.3)',
  },
  liveButtonText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  scoreSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: { fontSize: fontSize.sm, fontWeight: '700' },
  section: { paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: '600' },
  tipCard: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    backgroundColor: 'rgba(26,159,255,0.06)',
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(26,159,255,0.15)',
    gap: spacing.sm,
  },
  tipContent: { flex: 1 },
  tipTitle: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  tipText: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 2 },
});
