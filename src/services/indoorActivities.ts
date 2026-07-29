import { tr, trArray } from '@/src/i18n/translate';

export type IndoorActivityTag = 'hot' | 'cold';

export interface IndoorActivity {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  description: string;
  steps: string[];
  tags: IndoorActivityTag[];
}

const ACTIVITY_IDS = [
  'scent-games',
  'training',
  'frozen-kong',
  'snuffle-mat',
  'indoor-fetch',
  'chew-time',
  'grooming-bonding',
  'dig-box',
  'hide-and-seek',
  'food-puzzles',
  'obstacle-course',
  'tug-indoor',
] as const;

const ACTIVITY_TAGS: Record<(typeof ACTIVITY_IDS)[number], IndoorActivityTag[]> = {
  'scent-games': ['hot', 'cold'],
  training: ['hot', 'cold'],
  'frozen-kong': ['hot', 'cold'],
  'snuffle-mat': ['hot', 'cold'],
  'indoor-fetch': ['hot', 'cold'],
  'chew-time': ['hot', 'cold'],
  'grooming-bonding': ['hot', 'cold'],
  'dig-box': ['hot'],
  'hide-and-seek': ['cold'],
  'food-puzzles': ['cold'],
  'obstacle-course': ['cold'],
  'tug-indoor': ['cold'],
};

const ACTIVITY_EMOJI: Record<(typeof ACTIVITY_IDS)[number], string> = {
  'scent-games': '👃',
  training: '🎯',
  'frozen-kong': '🧊',
  'snuffle-mat': '🌿',
  'indoor-fetch': '🎾',
  'chew-time': '🦴',
  'grooming-bonding': '💆',
  'dig-box': '📦',
  'hide-and-seek': '🙈',
  'food-puzzles': '🧩',
  'obstacle-course': '🏃',
  'tug-indoor': '🪢',
};

function loadActivity(id: (typeof ACTIVITY_IDS)[number]): IndoorActivity {
  const base = `indoorActivities.${id}`;
  return {
    id,
    emoji: ACTIVITY_EMOJI[id],
    tags: ACTIVITY_TAGS[id],
    title: tr(`${base}.title`),
    summary: tr(`${base}.summary`),
    description: tr(`${base}.description`),
    steps: trArray(`${base}.steps`),
  };
}

export function getAllIndoorActivities(): IndoorActivity[] {
  return ACTIVITY_IDS.map((id) => loadActivity(id));
}

export function getIndoorActivitiesForTag(tag: IndoorActivityTag): IndoorActivity[] {
  return getAllIndoorActivities().filter((activity) => activity.tags.includes(tag));
}

export function getIndoorActivitiesForConditions(
  hot: boolean,
  cold: boolean,
): IndoorActivity[] {
  if (!hot && !cold) {
    return getAllIndoorActivities().filter(
      (activity) => activity.tags.includes('hot') && activity.tags.includes('cold'),
    );
  }
  if (hot && !cold) return getIndoorActivitiesForTag('hot');
  if (cold && !hot) return getIndoorActivitiesForTag('cold');
  const ids = new Set<string>();
  const combined: IndoorActivity[] = [];
  for (const activity of getAllIndoorActivities()) {
    if ((hot && activity.tags.includes('hot')) || (cold && activity.tags.includes('cold'))) {
      if (!ids.has(activity.id)) {
        ids.add(activity.id);
        combined.push(activity);
      }
    }
  }
  return combined;
}

export function getActivityById(id: string): IndoorActivity | undefined {
  if (!ACTIVITY_IDS.includes(id as (typeof ACTIVITY_IDS)[number])) return undefined;
  return loadActivity(id as (typeof ACTIVITY_IDS)[number]);
}

/** Static id list for tests — content is loaded via i18n at runtime. */
export const INDOOR_ACTIVITIES = ACTIVITY_IDS.map((id) => ({
  id,
  emoji: ACTIVITY_EMOJI[id],
  tags: ACTIVITY_TAGS[id],
  title: '',
  summary: '',
  description: '',
  steps: [] as string[],
}));
