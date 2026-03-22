import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../utils/theme';
import socket from '../utils/socket';

export default function LiveViewScreen() {
  const [frame, setFrame] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [showOverlay, setShowOverlay] = useState(true);

  useEffect(() => {
    socket.on('camera_frame', (data) => setFrame(data));
    socket.on('focus_update', (data) => setMetrics(data));

    return () => {
      socket.off('camera_frame');
      socket.off('focus_update');
    };
  }, []);

  const statusConfig = {
    focused: { color: colors.accent, label: 'Focused', icon: 'checkmark-circle' },
    distracted: { color: colors.warning, label: 'Looking Away', icon: 'eye-off' },
    away: { color: colors.danger, label: 'Away', icon: 'walk' },
    stranger: { color: colors.danger, label: 'Unknown Face!', icon: 'person-remove' },
  };

  const status = metrics ? statusConfig[metrics.status] || statusConfig.focused : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Camera Feed */}
      <View style={styles.feedContainer}>
        {frame ? (
          <Image source={{ uri: frame }} style={styles.feed} resizeMode="cover" />
        ) : (
          <View style={styles.noFeed}>
            <Ionicons name="videocam-off" size={48} color={colors.textMuted} />
            <Text style={styles.noFeedText}>Waiting for camera feed...</Text>
            <Text style={styles.noFeedHint}>
              Open FocusGuard on your laptop browser
            </Text>
          </View>
        )}

        {/* Overlay */}
        {showOverlay && metrics && frame && (
          <>
            <View style={styles.topOverlay}>
              <View style={[styles.statusBadge, { backgroundColor: `${status.color}cc` }]}>
                <Ionicons name={status.icon} size={14} color="#fff" />
                <Text style={styles.statusBadgeText}>{status.label}</Text>
              </View>
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeText}>{metrics.focusScore}</Text>
              </View>
            </View>

            <View style={styles.bottomOverlay}>
              <View style={styles.metricPill}>
                <Ionicons name="time" size={12} color={colors.accent} />
                <Text style={styles.pillText}>{formatDuration(metrics.focusTime)} focus</Text>
              </View>
              <View style={styles.metricPill}>
                <Ionicons name="eye-off" size={12} color={colors.warning} />
                <Text style={styles.pillText}>{metrics.distractionCount} distractions</Text>
              </View>
            </View>
          </>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, showOverlay && styles.controlButtonActive]}
          onPress={() => setShowOverlay(!showOverlay)}
        >
          <Ionicons
            name={showOverlay ? 'eye' : 'eye-off'}
            size={22}
            color={showOverlay ? colors.primary : colors.textMuted}
          />
          <Text style={[styles.controlLabel, showOverlay && { color: colors.primary }]}>
            AI Overlay
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="camera" size={22} color={colors.textMuted} />
          <Text style={styles.controlLabel}>Snapshot</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="expand" size={22} color={colors.textMuted} />
          <Text style={styles.controlLabel}>Fullscreen</Text>
        </TouchableOpacity>
      </View>

      {/* Live Stats */}
      {metrics && (
        <View style={styles.liveStats}>
          <Text style={styles.liveStatsTitle}>Live Metrics</Text>
          <View style={styles.statsRow}>
            <StatItem label="Focus" value={`${metrics.focusRatio}%`} color={colors.accent} />
            <StatItem label="Session" value={formatDuration(metrics.sessionDuration)} color={colors.primary} />
            <StatItem label="Away" value={formatDuration(metrics.awayTime)} color={colors.danger} />
          </View>
        </View>
      )}
    </View>
  );
}

function StatItem({ label, value, color }) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  feedContainer: {
    marginTop: 50,
    marginHorizontal: spacing.lg,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    aspectRatio: 4 / 3,
    position: 'relative',
  },
  feed: { width: '100%', height: '100%' },
  noFeed: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  noFeedText: { color: colors.textSecondary, fontSize: fontSize.md, fontWeight: '600' },
  noFeedHint: { color: colors.textMuted, fontSize: fontSize.sm },
  topOverlay: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  statusBadgeText: { color: '#fff', fontSize: fontSize.xs, fontWeight: '700' },
  scoreBadge: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreBadgeText: { color: '#fff', fontSize: fontSize.md, fontWeight: '800' },
  bottomOverlay: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  pillText: { color: '#fff', fontSize: fontSize.xs, fontWeight: '600' },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  controlButton: {
    alignItems: 'center',
    gap: 4,
    padding: spacing.sm,
  },
  controlButtonActive: {
    backgroundColor: 'rgba(26,159,255,0.1)',
    borderRadius: 12,
  },
  controlLabel: { color: colors.textMuted, fontSize: fontSize.xs, fontWeight: '600' },
  liveStats: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  liveStatsTitle: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: fontSize.lg, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: fontSize.xs, fontWeight: '600', marginTop: 2 },
});
