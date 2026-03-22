import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Switch,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../utils/theme';

export default function SettingsScreen() {
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [serverIP, setServerIP] = useState('localhost:3001');
  const [settings, setSettings] = useState({
    awayAlerts: true,
    strangerAlerts: true,
    distractionAlerts: false,
    whatsappEnabled: true,
    pushNotifications: true,
    eyeStrainReminder: true,
    autoLockAlert: true,
    soundEnabled: true,
  });

  const toggleSetting = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    Alert.alert('Settings Saved', 'Your preferences have been updated.');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Connection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connection</Text>
          <View style={styles.card}>
            <View style={styles.inputRow}>
              <Text style={styles.inputLabel}>Server Address</Text>
              <TextInput
                style={styles.input}
                value={serverIP}
                onChangeText={setServerIP}
                placeholder="192.168.1.x:3001"
                placeholderTextColor={colors.textMuted}
              />
            </View>
            <Text style={styles.hint}>
              Enter your laptop's local IP address to connect
            </Text>
          </View>
        </View>

        {/* WhatsApp */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>WhatsApp Alerts</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
                <Text style={styles.settingLabel}>WhatsApp Notifications</Text>
              </View>
              <Switch
                value={settings.whatsappEnabled}
                onValueChange={() => toggleSetting('whatsappEnabled')}
                trackColor={{ false: colors.surfaceLight, true: 'rgba(0,229,160,0.3)' }}
                thumbColor={settings.whatsappEnabled ? colors.accent : colors.textMuted}
              />
            </View>
            {settings.whatsappEnabled && (
              <View style={styles.inputRow}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={whatsappNumber}
                  onChangeText={setWhatsappNumber}
                  placeholder="+1 234 567 8900"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                />
              </View>
            )}
          </View>
        </View>

        {/* Alert Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alert Types</Text>
          <View style={styles.card}>
            <SettingToggle
              icon="walk"
              iconColor={colors.danger}
              label="Away from Screen"
              description="Alert when screen is ON but you're away >2 min"
              value={settings.awayAlerts}
              onToggle={() => toggleSetting('awayAlerts')}
            />
            <View style={styles.divider} />
            <SettingToggle
              icon="person-remove"
              iconColor={colors.danger}
              label="Stranger Detection"
              description="Alert when unknown face is near your screen"
              value={settings.strangerAlerts}
              onToggle={() => toggleSetting('strangerAlerts')}
            />
            <View style={styles.divider} />
            <SettingToggle
              icon="eye-off"
              iconColor={colors.warning}
              label="Extended Distraction"
              description="Alert after 5+ min of looking away"
              value={settings.distractionAlerts}
              onToggle={() => toggleSetting('distractionAlerts')}
            />
            <View style={styles.divider} />
            <SettingToggle
              icon="lock-open"
              iconColor={colors.warning}
              label="Auto-Lock Reminder"
              description="Remind to lock screen when away"
              value={settings.autoLockAlert}
              onToggle={() => toggleSetting('autoLockAlert')}
            />
          </View>
        </View>

        {/* Wellness */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wellness</Text>
          <View style={styles.card}>
            <SettingToggle
              icon="eye"
              iconColor={colors.primary}
              label="Eye Strain Reminders"
              description="20-20-20 rule: every 20 min, look 20ft away for 20s"
              value={settings.eyeStrainReminder}
              onToggle={() => toggleSetting('eyeStrainReminder')}
            />
            <View style={styles.divider} />
            <SettingToggle
              icon="volume-high"
              iconColor={colors.primary}
              label="Sound Alerts"
              description="Play sound on mobile for critical alerts"
              value={settings.soundEnabled}
              onToggle={() => toggleSetting('soundEnabled')}
            />
          </View>
        </View>

        {/* Save */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Settings</Text>
        </TouchableOpacity>

        {/* About */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>FocusGuard AI</Text>
          <Text style={styles.aboutVersion}>Version 1.0.0</Text>
          <Text style={styles.aboutDesc}>
            AI-powered focus monitoring and security. All face detection runs locally on your device for privacy.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function SettingToggle({ icon, iconColor, label, description, value, onToggle }) {
  return (
    <View style={toggleStyles.row}>
      <View style={[toggleStyles.icon, { backgroundColor: `${iconColor}15` }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={toggleStyles.info}>
        <Text style={toggleStyles.label}>{label}</Text>
        <Text style={toggleStyles.desc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.surfaceLight, true: 'rgba(26,159,255,0.3)' }}
        thumbColor={value ? colors.primary : colors.textMuted}
      />
    </View>
  );
}

const toggleStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 4 },
  icon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1 },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  desc: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 1 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  section: { marginBottom: spacing.md },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  settingInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingLabel: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  inputRow: { marginTop: spacing.sm },
  inputLabel: { color: colors.textMuted, fontSize: fontSize.xs, fontWeight: '600', marginBottom: 4 },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    padding: 12,
    color: colors.text,
    fontSize: fontSize.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: spacing.xs, fontStyle: 'italic' },
  saveButton: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  saveButtonText: { color: '#fff', fontSize: fontSize.md, fontWeight: '700' },
  aboutSection: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: 4,
  },
  aboutTitle: { color: colors.textSecondary, fontSize: fontSize.md, fontWeight: '700' },
  aboutVersion: { color: colors.textMuted, fontSize: fontSize.xs },
  aboutDesc: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    textAlign: 'center',
    paddingHorizontal: spacing.xl * 2,
    marginTop: spacing.sm,
  },
});
