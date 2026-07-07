import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { IndoorActivity } from '@/src/services/indoorActivities';

interface IndoorActivitiesSectionProps {
  activities: IndoorActivity[];
  intro?: string;
  onLogActivity?: (title: string) => void;
}

function IndoorActivityDetail({
  activity,
  onBack,
  onLogActivity,
}: {
  activity: IndoorActivity;
  onBack: () => void;
  onLogActivity?: (title: string) => void;
}) {
  return (
    <View style={styles.detailPanel}>
      <Text style={styles.detailEmoji}>{activity.emoji}</Text>
      <Text style={styles.detailTitle}>{activity.title}</Text>
      <Text style={styles.detailDescription}>{activity.description}</Text>

      <Text style={styles.stepsTitle}>How to do it</Text>
      {activity.steps.map((step, index) => (
        <View key={step} style={styles.stepRow}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>{index + 1}</Text>
          </View>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}

      <Pressable style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>Back to activities</Text>
      </Pressable>
      {onLogActivity ? (
        <Pressable
          style={styles.logButton}
          onPress={() => {
            onLogActivity(activity.title);
            onBack();
          }}
        >
          <Text style={styles.logButtonText}>Log this activity</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function IndoorActivitiesSection({ activities, intro, onLogActivity }: IndoorActivitiesSectionProps) {
  const [selected, setSelected] = useState<IndoorActivity | null>(null);

  if (activities.length === 0) return null;

  if (selected) {
    return (
      <IndoorActivityDetail
        activity={selected}
        onBack={() => setSelected(null)}
        onLogActivity={onLogActivity}
      />
    );
  }

  return (
    <>
      {intro ? <Text style={styles.intro}>{intro}</Text> : null}

      <View style={styles.buttonGrid}>
        {activities.map((activity) => (
          <Pressable
            key={activity.id}
            style={styles.activityButton}
            onPress={() => setSelected(activity)}
            accessibilityRole="button"
            accessibilityLabel={`${activity.title}. ${activity.summary}. Tap for how-to guide.`}
          >
            <Text style={styles.activityEmoji}>{activity.emoji}</Text>
            <View style={styles.activityTextWrap}>
              <Text style={styles.activityTitle}>{activity.title}</Text>
              <Text style={styles.activitySummary}>{activity.summary}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
    marginBottom: 12,
  },
  buttonGrid: {
    gap: 8,
  },
  activityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  activityEmoji: {
    fontSize: 28,
    marginRight: 12,
  },
  activityTextWrap: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0D47A1',
  },
  activitySummary: {
    fontSize: 13,
    color: '#555',
    marginTop: 2,
    lineHeight: 18,
  },
  chevron: {
    fontSize: 22,
    color: '#1565C0',
    fontWeight: '300',
    marginLeft: 8,
  },
  detailPanel: {
    marginTop: 4,
  },
  detailEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  detailDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
    marginBottom: 16,
  },
  stepsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: '#444',
  },
  backButton: {
    backgroundColor: '#1565C0',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  logButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  logButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
