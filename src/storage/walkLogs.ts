import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WalkLogEntry } from '@/src/types/walkLog';

const WALK_LOG_KEY = '@dogsafe/walk_log';

export async function getWalkLogs(): Promise<WalkLogEntry[]> {
  const raw = await AsyncStorage.getItem(WALK_LOG_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as WalkLogEntry[];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))
      : [];
  } catch {
    return [];
  }
}

export async function saveWalkLogs(entries: WalkLogEntry[]): Promise<void> {
  await AsyncStorage.setItem(WALK_LOG_KEY, JSON.stringify(entries));
}

export async function addWalkLog(entry: Omit<WalkLogEntry, 'id'>): Promise<WalkLogEntry> {
  const entries = await getWalkLogs();
  const created: WalkLogEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  };
  entries.unshift(created);
  await saveWalkLogs(entries);
  return created;
}

export async function updateWalkLogNotes(id: string, notes: string): Promise<void> {
  const entries = await getWalkLogs();
  const index = entries.findIndex((entry) => entry.id === id);
  if (index === -1) return;
  entries[index] = { ...entries[index], notes: notes.trim() || undefined };
  await saveWalkLogs(entries);
}

export async function deleteWalkLog(id: string): Promise<void> {
  const entries = await getWalkLogs();
  await saveWalkLogs(entries.filter((entry) => entry.id !== id));
}
