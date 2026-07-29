import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import type { WalkWindow } from '@/src/types/safety';
import { verdictColor, verdictLabel } from '@/src/services/safetyEngine';

interface WalkWindowTimelineProps {
  windows: WalkWindow[];
}

export function WalkWindowTimeline({ windows }: WalkWindowTimelineProps) {
  const { t } = useTranslation();

  if (windows.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{t('walkWindows.noWindows')}</Text>
      </View>
    );
  }

  return (
    <View>
      {windows.map((window) => (
        <View
          key={`${window.startTime}-${window.endTime}`}
          style={[styles.card, { borderLeftColor: verdictColor(window.verdict) }]}
        >
          <View style={styles.header}>
            <Text style={styles.time}>{window.label}</Text>
            <View style={[styles.badge, { backgroundColor: verdictColor(window.verdict) }]}>
              <Text style={styles.badgeText}>{verdictLabel(window.verdict)}</Text>
            </View>
          </View>
          <Text style={styles.reason}>{window.reason}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  time: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  reason: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  empty: {
    padding: 20,
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
  },
  emptyText: {
    color: '#E65100',
    lineHeight: 20,
  },
});
