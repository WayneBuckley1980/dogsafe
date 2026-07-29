import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useApp } from '@/src/context/AppContext';
import type { AppLanguagePreference } from '@/src/i18n/languages';
import { SUPPORTED_LANGUAGES } from '@/src/i18n/languages';
import type { SurfaceType, VaccinationRecord } from '@/src/types/dog';
import { isNotificationsSupported } from '@/src/services/notifications';
import { STORE_CONFIG } from '@/src/constants/store';
import { ALL_SURFACE_TYPES, toggleEnabledSurface } from '@/src/utils/surfaces';
import { formatVaccinationDueMessage, getVaccinationsDueSoon } from '@/src/services/vaccinationReminders';

const LANGUAGE_OPTIONS: AppLanguagePreference[] = ['auto', ...SUPPORTED_LANGUAGES];

function createVaccinationId(): string {
  return `vac-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { settings, updateSettings } = useApp();
  const notificationsAvailable = isNotificationsSupported();
  const vaccinationsDue = getVaccinationsDueSoon(settings.vaccinations);

  const vet = settings.registeredVet ?? { name: '', phone: '', address: '' };

  function handleSurfaceToggle(surface: SurfaceType, enabled: boolean) {
    if (enabled) {
      if (settings.enabledSurfaces.includes(surface)) return;
      updateSettings({ enabledSurfaces: [...settings.enabledSurfaces, surface] });
      return;
    }
    updateSettings({ enabledSurfaces: toggleEnabledSurface(settings.enabledSurfaces, surface) });
  }

  function updateVet(partial: Partial<typeof vet>) {
    updateSettings({
      registeredVet: {
        name: partial.name ?? vet.name,
        phone: partial.phone ?? vet.phone,
        address: partial.address ?? vet.address,
      },
    });
  }

  function addVaccination() {
    const record: VaccinationRecord = {
      id: createVaccinationId(),
      label: t('settings.annualBooster'),
      lastGivenDate: '',
      nextDueDate: '',
    };
    updateSettings({ vaccinations: [...settings.vaccinations, record] });
  }

  function updateVaccination(id: string, partial: Partial<VaccinationRecord>) {
    updateSettings({
      vaccinations: settings.vaccinations.map((record) =>
        record.id === id ? { ...record, ...partial } : record,
      ),
    });
  }

  function removeVaccination(id: string) {
    updateSettings({
      vaccinations: settings.vaccinations.filter((record) => record.id !== id),
    });
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('settings.title')}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('language.title')}</Text>
        {LANGUAGE_OPTIONS.map((option) => {
          const selected = settings.languagePreference === option;
          return (
            <Pressable
              key={option}
              style={[styles.languageRow, selected && styles.languageRowSelected]}
              onPress={() => updateSettings({ languagePreference: option })}
            >
              <Text style={[styles.languageLabel, selected && styles.languageLabelSelected]}>
                {t(`language.${option}`)}
              </Text>
              {selected ? <Text style={styles.languageCheck}>✓</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.registeredVet')}</Text>
        <Text style={styles.sectionHint}>{t('settings.vetHint')}</Text>
        <Text style={styles.fieldLabel}>{t('settings.practiceName')}</Text>
        <TextInput
          style={styles.input}
          value={vet.name}
          onChangeText={(name) => updateVet({ name })}
          placeholder={t('settings.practiceNamePlaceholder')}
          placeholderTextColor="#999"
        />
        <Text style={styles.fieldLabel}>{t('settings.phoneNumber')}</Text>
        <TextInput
          style={styles.input}
          value={vet.phone}
          onChangeText={(phone) => updateVet({ phone })}
          placeholder={t('settings.phoneNumberPlaceholder')}
          placeholderTextColor="#999"
          keyboardType="phone-pad"
        />
        <Text style={styles.fieldLabel}>{t('settings.address')}</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          value={vet.address}
          onChangeText={(address) => updateVet({ address })}
          placeholder={t('settings.addressPlaceholder')}
          placeholderTextColor="#999"
          multiline
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.vaccinations')}</Text>
        <Text style={styles.sectionHint}>{t('settings.vaccinationsHint')}</Text>
        {vaccinationsDue.length > 0 ? (
          <View style={styles.dueBanner}>
            {vaccinationsDue.map((item) => (
              <Text key={item.record.id} style={styles.dueLine}>
                {formatVaccinationDueMessage(item)}
              </Text>
            ))}
          </View>
        ) : null}
        {settings.vaccinations.map((record) => (
          <View key={record.id} style={styles.vaccinationCard}>
            <Text style={styles.fieldLabel}>{t('settings.vaccinationName')}</Text>
            <TextInput
              style={styles.input}
              value={record.label}
              onChangeText={(label) => updateVaccination(record.id, { label })}
              placeholder={t('settings.vaccinationNamePlaceholder')}
              placeholderTextColor="#999"
            />
            <Text style={styles.fieldLabel}>{t('settings.lastGiven')}</Text>
            <TextInput
              style={styles.input}
              value={record.lastGivenDate}
              onChangeText={(lastGivenDate) => updateVaccination(record.id, { lastGivenDate })}
              placeholder="2026-01-15"
              placeholderTextColor="#999"
            />
            <Text style={styles.fieldLabel}>{t('settings.nextDue')}</Text>
            <TextInput
              style={styles.input}
              value={record.nextDueDate}
              onChangeText={(nextDueDate) => updateVaccination(record.id, { nextDueDate })}
              placeholder="2027-01-15"
              placeholderTextColor="#999"
            />
            <Text style={styles.fieldLabel}>{t('settings.notesOptional')}</Text>
            <TextInput
              style={styles.input}
              value={record.notes ?? ''}
              onChangeText={(notes) => updateVaccination(record.id, { notes })}
              placeholder={t('settings.notesPlaceholder')}
              placeholderTextColor="#999"
            />
            <Pressable style={styles.removeButton} onPress={() => removeVaccination(record.id)}>
              <Text style={styles.removeButtonText}>{t('common.remove')}</Text>
            </Pressable>
          </View>
        ))}
        <Pressable style={styles.addButton} onPress={addVaccination}>
          <Text style={styles.addButtonText}>+ {t('settings.addVaccination')}</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.display')}</Text>
        <View style={styles.row}>
          <Text>{t('settings.clock24')}</Text>
          <Switch
            value={settings.timeFormat === '12h'}
            onValueChange={(value) =>
              updateSettings({ timeFormat: value ? '12h' : '24h' })
            }
          />
          <Text>{t('settings.clock12')}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.units')}</Text>
        <View style={styles.row}>
          <Text>{t('settings.celsius')}</Text>
          <Switch
            value={settings.temperatureUnit === 'fahrenheit'}
            onValueChange={(value) =>
              updateSettings({ temperatureUnit: value ? 'fahrenheit' : 'celsius' })
            }
          />
          <Text>{t('settings.fahrenheit')}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.surfaces')}</Text>
        <Text style={styles.sectionHint}>{t('settings.surfacesHint')}</Text>
        {ALL_SURFACE_TYPES.map((surface) => (
          <View key={surface} style={styles.switchRow}>
            <Text style={styles.surfaceLabel}>{t(`surfaces.${surface}`)}</Text>
            <Switch
              value={settings.enabledSurfaces.includes(surface)}
              onValueChange={(enabled) => handleSurfaceToggle(surface, enabled)}
            />
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.notifications')}</Text>
        {!notificationsAvailable && (
          <Text style={styles.webNote}>{t('settings.notificationsWebNote')}</Text>
        )}
        <SettingSwitch
          label={t('settings.enableNotifications')}
          value={settings.notificationsEnabled}
          onChange={(value) => updateSettings({ notificationsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label={t('settings.heatAlerts')}
          value={settings.heatAlertsEnabled}
          onChange={(value) => updateSettings({ heatAlertsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label={t('settings.walkReminders')}
          value={settings.walkWindowAlertsEnabled}
          onChange={(value) => updateSettings({ walkWindowAlertsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label={t('settings.conditionAlerts')}
          value={settings.conditionChangeAlertsEnabled}
          onChange={(value) => updateSettings({ conditionChangeAlertsEnabled: value })}
          disabled={!notificationsAvailable}
        />
        <SettingSwitch
          label={t('settings.morningSummary')}
          value={settings.morningSummaryEnabled}
          onChange={(value) => updateSettings({ morningSummaryEnabled: value })}
          disabled={!notificationsAvailable}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.privacy')}</Text>
        <Text style={styles.body}>{t('settings.privacyBody')}</Text>
        <Text style={styles.disclaimer}>{t('settings.privacyDisclaimer')}</Text>
        <Pressable
          onPress={() => Linking.openURL(STORE_CONFIG.privacyPolicyUrl)}
          accessibilityRole="link"
        >
          <Text style={styles.link}>{t('settings.privacyPolicy')}</Text>
        </Pressable>
        <Pressable
          onPress={() => Linking.openURL(`mailto:${STORE_CONFIG.supportEmail}`)}
          accessibilityRole="link"
        >
          <Text style={styles.link}>{t('settings.contactSupport')}</Text>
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
  sectionHint: {
    color: '#666',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#F7F9FC',
  },
  languageRowSelected: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#1565C0',
  },
  languageLabel: {
    fontSize: 15,
    color: '#333',
  },
  languageLabelSelected: {
    fontWeight: '700',
    color: '#1565C0',
  },
  languageCheck: {
    color: '#1565C0',
    fontWeight: '800',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#F7F9FC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1a1a1a',
  },
  inputMultiline: {
    minHeight: 64,
    textAlignVertical: 'top',
  },
  dueBanner: {
    backgroundColor: '#FFF8E1',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  dueLine: {
    color: '#E65100',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
    fontWeight: '600',
  },
  vaccinationCard: {
    backgroundColor: '#F7F9FC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E3F2FD',
  },
  addButton: {
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#1565C0',
    fontWeight: '800',
    fontSize: 14,
  },
  removeButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  removeButtonText: {
    color: '#C62828',
    fontWeight: '700',
    fontSize: 13,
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
  surfaceLabel: {
    fontSize: 15,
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
