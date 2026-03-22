import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../utils/theme';

const severityConfig = {
  high: { color: colors.danger, icon: 'warning', bg: 'rgba(255,71,87,0.1)' },
  medium: { color: colors.warning, icon: 'alert-circle', bg: 'rgba(255,184,77,0.1)' },
  low: { color: colors.primary, icon: 'information-circle', bg: 'rgba(26,159,255,0.1)' },
};

const typeIcons = {
  user_away: 'walk',
  stranger: 'person-remove',
  distraction: 'eye-off',
};

export default function AlertCard({ alert, onDismiss }) {
  const config = severityConfig[alert.severity] || severityConfig.low;
  const timeAgo = getTimeAgo(alert.timestamp);

  return (
    <View style={[styles.card, { borderLeftColor: config.color }]}>
      <View style={styles.row}>
        <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
          <Ionicons
            name={typeIcons[alert.type] || config.icon}
            size={20}
            color={config.color}
          />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>{alert.title}</Text>
          <Text style={styles.message}>{alert.message}</Text>
          <Text style={styles.time}>{timeAgo}</Text>
        </View>
        {onDismiss && (
          <TouchableOpacity style={styles.dismissButton} onPress={() => onDismiss(alert.id)}>
            <Ionicons name="close" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function getTimeAgo(timestamp) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  title: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  message: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 2 },
  time: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 4 },
  dismissButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
