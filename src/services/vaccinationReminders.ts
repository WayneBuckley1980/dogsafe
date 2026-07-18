import type { VaccinationRecord } from '@/src/types/dog';
import { isNotificationsSupported } from '@/src/services/notifications';

const REMINDER_DAYS_BEFORE = 7;
export const VACCINATION_NOTIFICATION_PREFIX = 'vaccination-';

export interface VaccinationDueItem {
  record: VaccinationRecord;
  daysUntilDue: number;
  isOverdue: boolean;
}

function parseDate(isoDate: string): Date | null {
  const parsed = new Date(`${isoDate}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getVaccinationsDueSoon(
  vaccinations: VaccinationRecord[],
  withinDays = REMINDER_DAYS_BEFORE,
): VaccinationDueItem[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return vaccinations
    .map((record) => {
      const due = parseDate(record.nextDueDate);
      if (!due) return null;
      due.setHours(0, 0, 0, 0);
      const daysUntilDue = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (daysUntilDue > withinDays) return null;
      return {
        record,
        daysUntilDue,
        isOverdue: daysUntilDue < 0,
      };
    })
    .filter((item): item is VaccinationDueItem => item !== null)
    .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
}

export function formatVaccinationDueMessage(item: VaccinationDueItem): string {
  if (item.isOverdue) {
    const days = Math.abs(item.daysUntilDue);
    return `${item.record.label} was due ${days} day${days === 1 ? '' : 's'} ago. Contact your vet.`;
  }
  if (item.daysUntilDue === 0) {
    return `${item.record.label} is due today. Contact your vet to book.`;
  }
  return `${item.record.label} is due in ${item.daysUntilDue} day${item.daysUntilDue === 1 ? '' : 's'}.`;
}

export async function syncVaccinationReminders(
  vaccinations: VaccinationRecord[],
  notificationsEnabled: boolean,
): Promise<void> {
  if (!isNotificationsSupported() || !notificationsEnabled) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Notifications = require('expo-notifications');

    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const request of scheduled) {
      if (String(request.identifier).startsWith(VACCINATION_NOTIFICATION_PREFIX)) {
        await Notifications.cancelScheduledNotificationAsync(request.identifier);
      }
    }

    const dueItems = getVaccinationsDueSoon(vaccinations, 365);
    for (const item of dueItems) {
      const due = parseDate(item.record.nextDueDate);
      if (!due) continue;

      const triggerDate = new Date(due);
      triggerDate.setDate(triggerDate.getDate() - REMINDER_DAYS_BEFORE);
      triggerDate.setHours(9, 0, 0, 0);

      if (triggerDate.getTime() <= Date.now()) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: `${VACCINATION_NOTIFICATION_PREFIX}${item.record.id}`,
        content: {
          title: 'DogSafe — vaccination due soon',
          body: formatVaccinationDueMessage({ ...item, daysUntilDue: REMINDER_DAYS_BEFORE }),
          sound: 'default',
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
      });
    }
  } catch {
    // Notifications unavailable in this runtime
  }
}
