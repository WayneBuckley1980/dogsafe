import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { EmergencyTopic } from '@/src/services/emergencyAdvice';
import { getEmergencyDisclaimer } from '@/src/services/emergencyAdvice';
import { EmergencyCriticalBanner } from '@/src/components/EmergencyCriticalBanner';
import { EmergencyCprModule } from '@/src/components/EmergencyCprModule';
import { EmergencyDehydrationModule } from '@/src/components/EmergencyDehydrationModule';

interface EmergencyAdviceSectionProps {
  topics: EmergencyTopic[];
  selectedTopic: EmergencyTopic | null;
  onSelectTopic: (topic: EmergencyTopic | null) => void;
  onFindVet?: () => void;
  onCriticalStateChange?: (showCritical: boolean) => void;
}

export function EmergencyAdviceSection({
  topics,
  selectedTopic,
  onSelectTopic,
  onFindVet,
  onCriticalStateChange,
}: EmergencyAdviceSectionProps) {
  const { t } = useTranslation();
  const [dehydrationFlagsActive, setDehydrationFlagsActive] = useState(false);

  function handleDehydrationFlags(hasFlags: boolean) {
    setDehydrationFlagsActive(hasFlags);
    onCriticalStateChange?.(hasFlags || !!selectedTopic?.requiresImmediateVet);
  }

  if (selectedTopic) {
    const showCritical = selectedTopic.requiresImmediateVet || dehydrationFlagsActive;

    return (
      <View style={styles.detailPanel}>
        {showCritical ? <EmergencyCriticalBanner /> : null}

        <View style={styles.disclaimerBanner}>
          <Text style={styles.disclaimerText}>{getEmergencyDisclaimer(t)}</Text>
        </View>

        <Text style={styles.detailEmoji}>{selectedTopic.emoji}</Text>
        <Text style={styles.detailTitle}>{selectedTopic.title}</Text>
        <Text style={styles.detailSummary}>{selectedTopic.summary}</Text>

        {selectedTopic.coreRule ? (
          <View style={styles.coreRuleBox}>
            <Text style={styles.coreRuleLabel}>{t('emergency.coreRule')}</Text>
            <Text style={styles.coreRuleText}>{selectedTopic.coreRule}</Text>
          </View>
        ) : null}

        {selectedTopic.moduleType === 'cpr' && selectedTopic.cprBodyTypes ? (
          <EmergencyCprModule bodyTypes={selectedTopic.cprBodyTypes} />
        ) : null}

        {selectedTopic.moduleType === 'dehydration' && selectedTopic.dehydrationTriage ? (
          <EmergencyDehydrationModule
            steps={selectedTopic.dehydrationTriage}
            onFlagsChange={handleDehydrationFlags}
          />
        ) : null}

        <Text style={styles.sectionHeading}>
          {selectedTopic.moduleType === 'dehydration'
            ? t('emergency.firstAidProtocol')
            : t('emergency.emergencyActions')}
        </Text>
        {selectedTopic.actions.map((action) => (
          <View key={action.title} style={styles.actionRow}>
            <Text style={styles.actionBullet}>•</Text>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDetail}>{action.detail}</Text>
            </View>
          </View>
        ))}

        <View style={styles.doNotBox}>
          <Text style={styles.doNotHeading}>{t('emergency.doNotHeading')}</Text>
          {selectedTopic.doNot.map((item) => (
            <Text key={item} style={styles.doNotItem}>
              {item}
            </Text>
          ))}
        </View>

        {onFindVet ? (
          <Pressable style={styles.vetButton} onPress={onFindVet}>
            <Text style={styles.vetButtonText}>{t('emergency.findVet')}</Text>
          </Pressable>
        ) : null}

        <Pressable
          style={styles.backButton}
          onPress={() => {
            setDehydrationFlagsActive(false);
            onCriticalStateChange?.(false);
            onSelectTopic(null);
          }}
        >
          <Text style={styles.backButtonText}>{t('emergency.backToEmergencies')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View>
      {topics.map((topic) => (
        <Pressable
          key={topic.id}
          style={styles.topicRow}
          onPress={() => {
            onSelectTopic(topic);
            onCriticalStateChange?.(!!topic.requiresImmediateVet);
          }}
        >
          <Text style={styles.topicEmoji}>{topic.emoji}</Text>
          <View style={styles.topicText}>
            <Text style={styles.topicTitle}>{topic.title}</Text>
            <Text style={styles.topicSummary}>{topic.summary}</Text>
          </View>
          <Text style={styles.topicChevron}>›</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  detailPanel: {
    marginTop: 8,
  },
  disclaimerBanner: {
    backgroundColor: '#B71C1C',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  disclaimerText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  detailEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  detailSummary: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 12,
  },
  coreRuleBox: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6F00',
  },
  coreRuleLabel: {
    color: '#FFE0B2',
    fontWeight: '800',
    fontSize: 11,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  coreRuleText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  actionBullet: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    lineHeight: 20,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    marginBottom: 2,
  },
  actionDetail: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    lineHeight: 18,
  },
  doNotBox: {
    backgroundColor: '#FFEBEE',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  doNotHeading: {
    color: '#B71C1C',
    fontWeight: '800',
    fontSize: 13,
    marginBottom: 6,
  },
  doNotItem: {
    color: '#5D4037',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 4,
  },
  vetButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  vetButtonText: {
    color: '#C62828',
    fontWeight: '800',
    fontSize: 15,
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  topicEmoji: {
    fontSize: 22,
  },
  topicText: {
    flex: 1,
  },
  topicTitle: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  topicSummary: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 2,
  },
  topicChevron: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
  },
});
