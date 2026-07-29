import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  getEmergencyTopics,
  searchEmergencyTopics,
  shouldShowCriticalVetBanner,
  type EmergencyTopic,
} from '@/src/services/emergencyAdvice';
import { EmergencyAdviceSection } from '@/src/components/EmergencyAdviceSection';
import { EmergencyCriticalBanner } from '@/src/components/EmergencyCriticalBanner';

interface EmergencyAdviceCardProps {
  searchQuery?: string;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onExpand?: () => void;
  onFindVet?: () => void;
  selectedTopic: EmergencyTopic | null;
  onSelectedTopicChange: (topic: EmergencyTopic | null) => void;
}

export function EmergencyAdviceCard({
  searchQuery = '',
  expanded,
  onExpandedChange,
  onExpand,
  onFindVet,
  selectedTopic,
  onSelectedTopicChange,
}: EmergencyAdviceCardProps) {
  const { t } = useTranslation();
  const trimmedQuery = searchQuery.trim();
  const [dehydrationCritical, setDehydrationCritical] = useState(false);
  const allTopics = useMemo(() => getEmergencyTopics(t), [t, searchQuery]);

  const visibleTopics = useMemo(() => {
    if (trimmedQuery) return searchEmergencyTopics(searchQuery, t);
    return allTopics;
  }, [trimmedQuery, searchQuery, t, allTopics]);

  const showCriticalBanner = shouldShowCriticalVetBanner(
    searchQuery,
    selectedTopic,
    dehydrationCritical,
  );

  const headerSubtitle = trimmedQuery
    ? visibleTopics.length === 0
      ? t('emergency.noResults')
      : visibleTopics.length === 1
        ? visibleTopics[0].title
        : `${visibleTopics.length} · ${trimmedQuery}`
    : t('emergency.collapsedHint', { count: allTopics.length });

  return (
    <View style={styles.card}>
      {expanded && showCriticalBanner ? <EmergencyCriticalBanner /> : null}

      <Pressable
        style={styles.header}
        onPress={() => {
          const next = !expanded;
          onExpandedChange(next);
          if (next) onExpand?.();
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={t('emergency.cardTitle')}
      >
        <View style={styles.headerText}>
          <Text style={styles.cardTitle}>🚨 {t('emergency.cardTitle')}</Text>
          {!expanded ? <Text style={styles.collapsedHint}>{headerSubtitle}</Text> : null}
        </View>
        <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
      </Pressable>

      {expanded ? (
        <>
          {trimmedQuery ? (
            <Text style={styles.expandedSearchLabel}>{headerSubtitle}</Text>
          ) : null}
          {visibleTopics.length === 0 && trimmedQuery ? (
            <View style={styles.noResults}>
              <Text style={styles.noResultsText}>{t('emergency.noResults')}</Text>
              {onFindVet ? (
                <Pressable style={styles.noResultsButton} onPress={onFindVet}>
                  <Text style={styles.noResultsButtonText}>{t('emergency.callNearestVets')}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <EmergencyAdviceSection
              topics={visibleTopics}
              selectedTopic={selectedTopic}
              onSelectTopic={onSelectedTopicChange}
              onFindVet={onFindVet}
              onCriticalStateChange={setDehydrationCritical}
            />
          )}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#C62828',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#B71C1C',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  chevron: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '600',
  },
  collapsedHint: {
    marginTop: 4,
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 18,
  },
  expandedSearchLabel: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
  },
  noResults: {
    marginTop: 8,
  },
  noResultsText: {
    color: 'rgba(255,255,255,0.95)',
    marginBottom: 10,
    lineHeight: 18,
  },
  noResultsButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  noResultsButtonText: {
    color: '#C62828',
    fontWeight: '700',
    fontSize: 13,
  },
});
