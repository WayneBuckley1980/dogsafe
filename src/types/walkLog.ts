export type WalkLogEntryType = 'walk' | 'activity';

export interface WalkLogEntry {
  id: string;
  type: WalkLogEntryType;
  title: string;
  notes?: string;
  dogIds?: string[];
  loggedAt: string;
}

export interface StreakState {
  /** Consecutive days the app was opened. */
  totalStreak: number;
  /** ISO date (YYYY-MM-DD) of the last open day in the user's timezone. */
  lastOpenDate: string | null;
  /** Map of YYYY-MM-DD → opened that day (rolling week display uses last 7 calendar days). */
  openDates: string[];
}
