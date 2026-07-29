import type { TFunction } from 'i18next';
import i18n from '@/src/i18n';

export interface EmergencyAction {
  title: string;
  detail: string;
}

export interface CprBodyTypeGuide {
  id: string;
  label: string;
  positioning: string;
  compressionTechnique: string;
}

export interface DehydrationTriageStep {
  id: string;
  step: string;
  howTo: string;
  flagIf: string;
}

export type EmergencyModuleType = 'standard' | 'cpr' | 'dehydration';

export interface EmergencyTopic {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  coreRule?: string;
  keywords: string[];
  actions: EmergencyAction[];
  doNot: string[];
  requiresImmediateVet?: boolean;
  moduleType?: EmergencyModuleType;
  cprBodyTypes?: CprBodyTypeGuide[];
  dehydrationTriage?: DehydrationTriageStep[];
}

interface LocalizedEmergencyTopic {
  title: string;
  summary: string;
  coreRule?: string;
  actions: EmergencyAction[];
  doNot: string[];
  keywords?: string[];
  cprBodyTypes?: CprBodyTypeGuide[];
  dehydrationTriage?: DehydrationTriageStep[];
}

const EMERGENCY_TOPIC_IDS = [
  'severe-bleeding',
  'burns-scalds',
  'collapse-unconscious',
  'cpr',
  'dehydration',
  'heatstroke',
  'snake-bite',
  'insect-stings',
  'tick-bites',
  'dog-bite-wounds',
  'poisoning',
  'choking',
  'seasonal-risks',
] as const;

const EMERGENCY_TOPIC_META: Record<
  (typeof EMERGENCY_TOPIC_IDS)[number],
  {
    emoji: string;
    requiresImmediateVet?: boolean;
    moduleType?: EmergencyModuleType;
    searchKeywords: string[];
  }
> = {
  'severe-bleeding': {
    emoji: '🩸',
    requiresImmediateVet: true,
    searchKeywords: ['bleeding', 'blood', 'severe bleed', 'spurting', 'arterial', 'hemorrhage', 'cut', 'wound'],
  },
  'burns-scalds': {
    emoji: '🔥',
    requiresImmediateVet: true,
    searchKeywords: ['burn', 'scald', 'hot', 'boiling', 'steam', 'chemical burn', 'fire'],
  },
  'collapse-unconscious': {
    emoji: '😵',
    requiresImmediateVet: true,
    searchKeywords: ['collapse', 'unconscious', 'unresponsive', 'passed out', 'trauma', 'hit by car'],
  },
  cpr: {
    emoji: '❤️‍🩹',
    requiresImmediateVet: true,
    moduleType: 'cpr',
    searchKeywords: ['cpr', 'cardiac', 'not breathing', 'no pulse', 'resuscitation'],
  },
  dehydration: {
    emoji: '💧',
    moduleType: 'dehydration',
    searchKeywords: ['dehydrated', 'dehydration', 'dry gums', 'tacky gums', 'sunken eyes', 'not drinking'],
  },
  heatstroke: {
    emoji: '🌡️',
    requiresImmediateVet: true,
    searchKeywords: ['heat', 'hot', 'panting', 'sun', 'summer', 'overheating', 'heatstroke'],
  },
  'snake-bite': {
    emoji: '🐍',
    requiresImmediateVet: true,
    searchKeywords: ['adder', 'snake', 'viper', 'bite', 'venom', 'reptile'],
  },
  'insect-stings': {
    emoji: '🐝',
    searchKeywords: ['bee', 'wasp', 'sting', 'insect', 'ant', 'spider', 'swollen face'],
  },
  'tick-bites': {
    emoji: '🕷️',
    searchKeywords: ['tick', 'bug', 'parasite', 'bloodsucker', 'deer tick'],
  },
  'dog-bite-wounds': {
    emoji: '🩹',
    searchKeywords: ['fight', 'dog bite', 'bleeding', 'cut', 'wound', 'rip', 'tear'],
  },
  poisoning: {
    emoji: '☠️',
    requiresImmediateVet: true,
    searchKeywords: ['poison', 'chocolate', 'grapes', 'xylitol', 'antifreeze', 'ate', 'toxic', 'ingestion'],
  },
  choking: {
    emoji: '🆘',
    requiresImmediateVet: true,
    searchKeywords: ['choking', 'ball', 'stick', 'bone', 'throat', "can't breathe", 'gasping', 'airway'],
  },
  'seasonal-risks': {
    emoji: '🦠',
    searchKeywords: ['mud', 'rot', 'algae', 'pond', 'lake', 'crgv', 'alabama rot'],
  },
};

export function getEmergencyDisclaimer(t: TFunction = i18n.t.bind(i18n)): string {
  return t('emergency.disclaimer');
}

export function getSeekImmediateVetBanner(t: TFunction = i18n.t.bind(i18n)): string {
  return t('emergency.seekImmediateVet');
}

export function getEmergencyTopics(t: TFunction = i18n.t.bind(i18n)): EmergencyTopic[] {
  return EMERGENCY_TOPIC_IDS.map((id) => {
    const meta = EMERGENCY_TOPIC_META[id];
    const localized = t(`emergency.topics.${id}`, { returnObjects: true }) as LocalizedEmergencyTopic;

    return {
      id,
      emoji: meta.emoji,
      requiresImmediateVet: meta.requiresImmediateVet,
      moduleType: meta.moduleType,
      title: localized.title,
      summary: localized.summary,
      coreRule: localized.coreRule,
      actions: localized.actions ?? [],
      doNot: localized.doNot ?? [],
      cprBodyTypes: localized.cprBodyTypes,
      dehydrationTriage: localized.dehydrationTriage,
      keywords: [...meta.searchKeywords, ...(localized.keywords ?? [])],
    };
  });
}

/** @deprecated Use getEmergencyTopics() after i18n is initialized */
export function getLegacyEmergencyTopics(): EmergencyTopic[] {
  return getEmergencyTopics();
}

export const CRITICAL_EMERGENCY_TERMS = [
  'spurting',
  'arterial',
  'unconscious',
  'collapse',
  'not breathing',
  'cpr',
  'severe bleed',
  'large burn',
  'grey gums',
  'blue gums',
  'unresponsive',
  'sunken eyes',
];

export function getEmergencyTopicById(id: string, t: TFunction = i18n.t.bind(i18n)): EmergencyTopic | undefined {
  return getEmergencyTopics(t).find((topic) => topic.id === id);
}

function fuzzyContains(target: string, query: string): boolean {
  if (!query) return true;
  let index = 0;
  for (const char of target) {
    if (char === query[index]) index += 1;
    if (index >= query.length) return true;
  }
  return false;
}

export function searchEmergencyTopics(query: string, t: TFunction = i18n.t.bind(i18n)): EmergencyTopic[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  return getEmergencyTopics(t).filter((topic) => {
    const haystack = [topic.title, topic.summary, ...topic.keywords].join(' ').toLowerCase();

    if (haystack.includes(normalized)) return true;
    return topic.keywords.some(
      (keyword) => keyword.includes(normalized) || fuzzyContains(keyword, normalized),
    );
  });
}

export function shouldShowCriticalVetBanner(
  searchQuery: string,
  selectedTopic: EmergencyTopic | null,
  dehydrationFlagsActive = false,
): boolean {
  if (dehydrationFlagsActive) return true;
  if (selectedTopic?.requiresImmediateVet) return true;

  const normalized = searchQuery.trim().toLowerCase();
  if (!normalized) return false;

  return CRITICAL_EMERGENCY_TERMS.some(
    (term) => normalized.includes(term) || term.includes(normalized),
  );
}
