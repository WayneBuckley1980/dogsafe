import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  EMERGENCY_TOPICS,
  searchEmergencyTopics,
  type EmergencyTopic,
} from '@/src/services/emergencyAdvice';
import { EmergencyAdviceSection } from '@/src/components/EmergencyAdviceSection';

interface EmergencyAdviceCardProps {
  searchQuery?: string;
  onExpand?: () => void;
  onFindVet?: () => void;
  externalSelectedTopic?: EmergencyTopic | null;
  onSelectedTopicChange?: (topic: EmergencyTopic | null) => void;
}

export function EmergencyAdviceCard({
  searchQuery = '',
  onExpand,
  onFindVet,
  externalSelectedTopic,
  onSelectedTopicChange,
}: EmergencyAdviceCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [internalSelected, setInternalSelected] = useState<EmergencyTopic | null>(null);

  const selectedTopic = externalSelectedTopic !== undefined ? externalSelectedTopic : internalSelected;

  const setSelectedTopic = (topic: EmergencyTopic | null) => {
    if (onSelectedTopicChange) onSelectedTopicChange(topic);
    else setInternalSelected(topic);
    if (topic && !expanded) setExpanded(true);
  };

  const visibleTopics = useMemo(() => {
    if (searchQuery.trim()) return searchEmergencyTopics(searchQuery);
    return EMERGENCY_TOPICS;
  }, [searchQuery]);

  const collapsedHint =
    searchQuery.trim() && visibleTopics.length > 0
      ? `${visibleTopics.length} match${visibleTopics.length === 1 ? '' : 'es'} — tap to view steps`
      : `${EMERGENCY_TOPICS.length} emergencies — heatstroke, poisoning, choking, and more`;

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.header}
        onPress={() => {
          setExpanded((value) => {
            const next = !value;
            if (next) onExpand?.();
            return next;
          });
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`Dog first aid. ${expanded ? 'Collapse' : 'Expand'} emergency advice.`}
      >
        <Text style={styles.cardTitle}>🚨 Dog first aid & emergencies</Text>
        <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
      </Pressable>

      {expanded ? (
        <EmergencyAdviceSection
          topics={visibleTopics}
          selectedTopic={selectedTopic}
          onSelectTopic={setSelectedTopic}
          onFindVet={onFindVet}
        />
      ) : (
        <Text style={styles.collapsedHint}>{collapsedHint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#C62828',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#B71C1C',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    flex: 1,
  },
  chevron: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '600',
  },
  collapsedHint: {
    marginTop: 8,
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 18,
  },
});
