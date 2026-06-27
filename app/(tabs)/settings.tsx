import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useApp } from '@/src/context/AppContext';
import type { SurfaceType } from '@/src/types/dog';
import { isNotificationsSupported } from '@/src/services/notifications';
import { STORE_CONFIG } from '@/src/constants/store';

const SURFACES: SurfaceType[] = ['asphalt', 'concrete', 'grass'];

export default function SettingsScreen() {
  const { settings, updateSettings } = useApp();
  const notificationsAvailable = isNotificationsSupported();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Units</Text>
        <View style={styles.row}>
          <Text>Celsius (°C)</Text>
          <Switch
            value={settings.temperatureUnit === 'fahrenheit'}
            onValueChange={(value) =>
              updateSettings({ temperatureUnit: value ? 'fahrenheit' : 'celsius' })
            }
          />
          <Text>Fahrenheit (°F)</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Default walking surface</Text>
        {SURFACES.map((surface) => (
          <View key={surface} style={styles.switchRow}>
            <Text style={styles.capitalize}>{surface}</Text>
            <Switch
              value={settings.defaultSurface === surface}
              onValueChange={() => updateSettings({ defaultSurface: surface })}
            />
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        {!notificationsAvailable && (
          <Text style={styles.webNote}>
            Push notifications are available on iOS and Android. Use the mobile app for walk and heat
            alerts.
          </Text>
        )}
        <SettingSwitch
          label="Enable notifications"
          value={settings.notificationsEnabled}
          onChange={(value) => updateSettings({ notificationsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label="High-temperature alerts"
          value={settings.heatAlertsEnabled}
          onChange={(value) => updateSettings({ heatAlertsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label="Walk window reminders"
          value={settings.walkWindowAlertsEnabled}
          onChange={(value) => updateSettings({ walkWindowAlertsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label="Condition change alerts"
          value={settings.conditionChangeAlertsEnabled}
          onChange={(value) => updateSettings({ conditionChangeAlertsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label="Morning summary"
          value={settings.morningSummaryEnabled}
          onChange={(value) => updateSettings({ morningSummaryEnabled: value })}
          disabled={!notificationsAvailable}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy</Text>
        <Text style={styles.body}>
          Your location and dog profiles stay on this device. Weather data is fetched directly from
          Open-Meteo using coordinates only.
        </Text>
        <Text style={styles.disclaimer}>
          DogSafe provides safety estimates, not veterinary advice. Always use the 7-second hand test
          before walking on hard surfaces.
        </Text>
        <Pressable
          onPress={() => Linking.openURL(STORE_CONFIG.privacyPolicyUrl)}
          accessibilityRole="link"
        >
          <Text style={styles.link}>Privacy Policy</Text>
        </Pressable>
        <Pressable
          onPress={() => Linking.openURL(`mailto:${STORE_CONFIG.supportEmail}`)}
          accessibilityRole="link"
        >
          <Text style={styles.link}>Contact support</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function SettingSwitch({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={[styles.switchRow, disabled && styles.switchRowDisabled]}>
      <Text style={disabled ? styles.disabledText : undefined}>{label}</Text>
      <Switch value={value} onValueChange={onChange} disabled={disabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  capitalize: {
    textTransform: 'capitalize',
  },
  body: {
    color: '#444',
    lineHeight: 20,
  },
  disclaimer: {
    marginTop: 10,
    color: '#666',
    fontSize: 13,
    lineHeight: 18,
  },
  webNote: {
    color: '#1565C0',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
    backgroundColor: '#E3F2FD',
    padding: 10,
    borderRadius: 8,
  },
  switchRowDisabled: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#888',
  },
  link: {
    color: '#1565C0',
    fontWeight: '600',
    marginTop: 12,
    fontSize: 15,
  },
});
