import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { VaccinationDueItem } from '@/src/services/vaccinationReminders';
import { formatVaccinationDueMessage } from '@/src/services/vaccinationReminders';

interface VaccinationReminderBannerProps {
  items: VaccinationDueItem[];
}

export function VaccinationReminderBanner({ items }: VaccinationReminderBannerProps) {
  const { t } = useTranslation();

  if (items.length === 0) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.title}>💉 {t('vaccination.reminderTitle')}</Text>
      {items.slice(0, 3).map((item) => (
        <Text key={item.record.id} style={styles.line}>
          {formatVaccinationDueMessage(item)}
        </Text>
      ))}
      {items.length > 3 ? (
        <Text style={styles.more}>{t('vaccination.moreInSettings')}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#A5D6A7',
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2E7D32',
    marginBottom: 6,
  },
  line: {
    fontSize: 13,
    color: '#1B5E20',
    lineHeight: 18,
    marginBottom: 4,
  },
  more: {
    fontSize: 12,
    color: '#388E3C',
    fontWeight: '600',
    marginTop: 2,
  },
});
