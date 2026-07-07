import type { TimeFormat } from '@/src/types/dog';
import type { FormatTimeOptions } from '@/src/services/weather';

export function formatTimeOptions(timeFormat: TimeFormat): FormatTimeOptions {
  return { hour12: timeFormat === '12h' };
}
