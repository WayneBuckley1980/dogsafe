import i18n, { ensureI18n } from '@/src/i18n/instance';

ensureI18n();

/** Non-React translation helper for services and utilities. */
export function tr(key: string, options?: Record<string, unknown>): string {
  return i18n.t(key, options);
}

/** Load a translated string array from i18n (e.g. bullet lists). */
export function trArray(key: string): string[] {
  const value = i18n.t(key, { returnObjects: true });
  return Array.isArray(value) ? (value as string[]) : [];
}

/** Marks a reason as positive (good conditions) for summary filtering. */
export const POSITIVE_REASON_PREFIX = '\u0001';

export function markPositiveReason(text: string): string {
  return `${POSITIVE_REASON_PREFIX}${text}`;
}

export function isPositiveReason(reason: string): boolean {
  return reason.startsWith(POSITIVE_REASON_PREFIX);
}

export function displayReason(reason: string): string {
  return isPositiveReason(reason) ? reason.slice(POSITIVE_REASON_PREFIX.length) : reason;
}

export function filterSummaryReasons(reasons: string[]): string[] {
  return reasons.filter((reason) => !isPositiveReason(reason)).map(displayReason);
}
