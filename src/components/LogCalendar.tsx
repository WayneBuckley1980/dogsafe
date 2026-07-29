import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getLocalDateKey } from '@/src/storage/streak';
import { APP_BLUE, STREAK_GOLD } from '@/src/components/StreakAnimations';
import type { StreakState } from '@/src/types/walkLog';
import { getIntlLocale } from '@/src/i18n/locale';

interface LogCalendarProps {
  logDateKeys: Set<string>;
  streak: StreakState;
  timezone?: string;
  selectedDateKey?: string | null;
  onSelectDate?: (dateKey: string | null) => void;
}

const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function getMonthLabel(date: Date, timezone?: string): string {
  return date.toLocaleDateString(getIntlLocale(), {
    month: 'long',
    year: 'numeric',
    ...(timezone ? { timeZone: timezone } : {}),
  });
}

/** Monday-based offset for the first day of a month (0 = Monday). */
function getMondayOffset(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

export function LogCalendar({
  logDateKeys,
  streak,
  timezone,
  selectedDateKey,
  onSelectDate,
}: LogCalendarProps) {
  const { t } = useTranslation();
  const todayKey = getLocalDateKey(new Date(), timezone);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
  const activeDateKey = selectedDateKey ?? todayKey;

  const cells = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leading = getMondayOffset(new Date(year, month, 1));
    const items: Array<{ key: string; day?: number; dateKey?: string }> = [];

    for (let i = 0; i < leading; i += 1) {
      items.push({ key: `pad-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      items.push({
        key: getLocalDateKey(date, timezone),
        day,
        dateKey: getLocalDateKey(date, timezone),
      });
    }

    return items;
  }, [visibleMonth, timezone]);

  const streakLabel =
    streak.totalStreak === 1
      ? t('streak.dayStreak', { count: streak.totalStreak })
      : t('streak.daysStreak', { count: streak.totalStreak });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.navButton}
          onPress={() => setVisibleMonth((month) => addMonths(month, -1))}
          accessibilityLabel={t('calendar.prevMonth')}
        >
          <Text style={styles.navText}>‹</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.monthLabel}>{getMonthLabel(visibleMonth, timezone)}</Text>
          <Text style={styles.streakLabel}>{streakLabel}</Text>
        </View>
        <Pressable
          style={styles.navButton}
          onPress={() => setVisibleMonth((month) => addMonths(month, 1))}
          accessibilityLabel={t('calendar.nextMonth')}
        >
          <Text style={styles.navText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label, index) => (
          <Text key={`${label}-${index}`} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell) => {
          if (!cell.day || !cell.dateKey) {
            return <View key={cell.key} style={styles.cell} />;
          }

          const hasLog = logDateKeys.has(cell.dateKey);
          const openedApp = streak.openDates.includes(cell.dateKey);
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === activeDateKey;

          return (
            <Pressable
              key={cell.key}
              style={[
                styles.cell,
                hasLog && styles.cellLogged,
                isToday && styles.cellToday,
                isSelected && styles.cellSelected,
              ]}
              onPress={() => onSelectDate?.(cell.dateKey ?? null)}
              accessibilityRole="button"
              accessibilityLabel={`${cell.day}${hasLog ? ', has logged activity' : ''}${isSelected ? ', selected' : ''}`}
            >
              <Text style={[styles.dayNumber, (isToday || isSelected) && styles.dayNumberToday]}>
                {cell.day}
              </Text>
              <View style={styles.markers}>
                {hasLog ? <View style={styles.logDot} /> : null}
                {openedApp ? (
                  <Ionicons name="paw" size={10} color={STREAK_GOLD} style={styles.pawIcon} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>Logged walk/activity</Text>
        </View>
        <View style={styles.legendItem}>
          <Ionicons name="paw" size={12} color={STREAK_GOLD} />
          <Text style={styles.legendText}>Opened app</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E3F2FD',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  navButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 24,
    color: APP_BLUE,
    fontWeight: '600',
    lineHeight: 28,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1a1a1a',
  },
  streakLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_BLUE,
    marginTop: 2,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: '#888',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  cellLogged: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
  },
  cellToday: {
    borderWidth: 2,
    borderColor: APP_BLUE,
    borderRadius: 8,
  },
  cellSelected: {
    backgroundColor: '#BBDEFB',
    borderRadius: 8,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  dayNumberToday: {
    color: APP_BLUE,
    fontWeight: '800',
  },
  markers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 12,
    marginTop: 1,
  },
  logDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: APP_BLUE,
  },
  pawIcon: {
    marginTop: -1,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: APP_BLUE,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
});
