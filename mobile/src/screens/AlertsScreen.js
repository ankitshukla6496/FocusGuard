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
import AlertCard from '../components/AlertCard';
import { mockAlertHistory } from '../data/mockInsights';

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState(mockAlertHistory);

  useEffect(() => {
    socket.on('alert', (alert) => {
      setAlerts((prev) => [alert, ...prev]);
    });

    socket.on('alert_history', (history) => {
      if (history && history.length > 0) {
        setAlerts(history);
      }
    });

    return () => {
      socket.off('alert');
      socket.off('alert_history');
    };
  }, []);

  const dismissAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const highAlerts = alerts.filter((a) => a.severity === 'high');
  const otherAlerts = alerts.filter((a) => a.severity !== 'high');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Alerts</Text>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setAlerts([])}
          >
            <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        {/* Alert summary */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderColor: colors.danger }]}>
            <Ionicons name="warning" size={20} color={colors.danger} />
            <Text style={[styles.summaryValue, { color: colors.danger }]}>{highAlerts.length}</Text>
            <Text style={styles.summaryLabel}>Critical</Text>
          </View>
          <View style={[styles.summaryCard, { borderColor: colors.warning }]}>
            <Ionicons name="alert-circle" size={20} color={colors.warning} />
            <Text style={[styles.summaryValue, { color: colors.warning }]}>
              {alerts.filter((a) => a.severity === 'medium').length}
            </Text>
            <Text style={styles.summaryLabel}>Warning</Text>
          </View>
          <View style={[styles.summaryCard, { borderColor: colors.primary }]}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.primary }]}>
              {alerts.filter((a) => a.severity === 'low').length}
            </Text>
            <Text style={styles.summaryLabel}>Info</Text>
          </View>
        </View>

        {/* Critical alerts first */}
        {highAlerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Critical Alerts</Text>
            {highAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} onDismiss={dismissAlert} />
            ))}
          </View>
        )}

        {/* Other alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {highAlerts.length > 0 ? 'Other Alerts' : 'All Alerts'}
          </Text>
          {otherAlerts.length > 0 ? (
            otherAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} onDismiss={dismissAlert} />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="shield-checkmark" size={48} color={colors.accent} />
              <Text style={styles.emptyTitle}>All Clear</Text>
              <Text style={styles.emptyText}>No alerts to show</Text>
            </View>
          )}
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
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: spacing.sm,
  },
  clearText: { color: colors.textMuted, fontSize: fontSize.sm },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryValue: { fontSize: fontSize.xl, fontWeight: '800' },
  summaryLabel: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: '600' },
  section: { paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.sm,
  },
  emptyTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  emptyText: { color: colors.textMuted, fontSize: fontSize.sm },
});
