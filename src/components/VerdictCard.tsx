import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DogSafetyResult, HeatLevel, Verdict, WinterHazard } from '@/src/types/safety';
import type { SurfaceType } from '@/src/types/dog';
import { verdictColor, verdictLabel } from '@/src/services/safetyEngine';
import { getDogDisplayBreed } from '@/src/utils/breeds';
import { getDogVerdictAdvice, getVerdictAdvice } from '@/src/services/safetyAdvice';
import { AdviceModal } from '@/src/components/AdviceModal';

interface VerdictCardProps {
  result: DogSafetyResult;
  temperatureUnit: 'celsius' | 'fahrenheit';
  surfaceType: SurfaceType;
  airTemp: number;
  feelsLike: number;
}

export function VerdictCard({ result, surfaceType, airTemp, feelsLike }: VerdictCardProps) {
  const [open, setOpen] = useState(false);
  const color = verdictColor(result.verdict);
  const tappable = result.verdict !== 'safe';

  const content = (
    <>
      <View style={styles.header}>
        <Text style={styles.name}>{result.dog.name}</Text>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeText}>{verdictLabel(result.verdict)}</Text>
        </View>
      </View>
      <Text style={styles.breed}>{getDogDisplayBreed(result.dog)}</Text>
      {result.reasons.slice(0, 2).map((reason) => (
        <Text key={reason} style={styles.reason}>
          • {reason}
        </Text>
      ))}
      {tappable ? <Text style={styles.tapHint}>Tap for advice on what to do</Text> : null}
    </>
  );

  return (
    <>
      {tappable ? (
        <Pressable
          style={[styles.card, { borderLeftColor: color }]}
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${result.dog.name}: ${verdictLabel(result.verdict)}. Tap for advice.`}
        >
          {content}
        </Pressable>
      ) : (
        <View style={[styles.card, { borderLeftColor: color }]}>{content}</View>
      )}

      <AdviceModal
        visible={open}
        onClose={() => setOpen(false)}
        title={`${result.dog.name} — ${verdictLabel(result.verdict)}`}
        subtitle={getDogDisplayBreed(result.dog)}
        sections={getDogVerdictAdvice(result, surfaceType, airTemp, feelsLike)}
      />
    </>
  );
}

interface HouseholdVerdictBannerProps {
  verdict: Verdict;
  worstHeatLevel: HeatLevel;
  airTemp: number;
  feelsLike: number;
  winterHazards: WinterHazard[];
  surfaceType: SurfaceType;
  reasons: string[];
}

export function HouseholdVerdictBanner({
  verdict,
  worstHeatLevel,
  airTemp,
  feelsLike,
  winterHazards,
  surfaceType,
  reasons,
}: HouseholdVerdictBannerProps) {
  const [open, setOpen] = useState(false);
  const color = verdictColor(verdict);
  const tappable = verdict !== 'safe';

  const banner = (
    <>
      <Text style={styles.bannerTitle}>{verdictLabel(verdict)}</Text>
      <Text style={styles.bannerSubtitle}>
        {verdict === 'caution'
          ? 'Check details — shaded grass only if hot; avoid tarmac, concrete, and direct sun'
          : 'Household summary for all saved dogs'}
      </Text>
      {tappable ? <Text style={styles.bannerTapHint}>Tap for advice and alternative activities</Text> : null}
    </>
  );

  return (
    <>
      {tappable ? (
        <Pressable
          style={[styles.banner, { backgroundColor: color }]}
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${verdictLabel(verdict)}. Tap for advice.`}
        >
          {banner}
        </Pressable>
      ) : (
        <View style={[styles.banner, { backgroundColor: color }]}>{banner}</View>
      )}

      <AdviceModal
        visible={open}
        onClose={() => setOpen(false)}
        title={verdictLabel(verdict)}
        subtitle="Advice for your household"
        sections={getVerdictAdvice({
          verdict,
          worstHeatLevel,
          airTemp,
          feelsLike,
          winterHazards,
          surfaceType,
          reasons,
        })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  breed: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  reason: {
    fontSize: 14,
    color: '#333',
    marginTop: 4,
    lineHeight: 20,
  },
  tapHint: {
    fontSize: 12,
    color: '#1565C0',
    fontWeight: '600',
    marginTop: 10,
  },
  banner: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
  },
  bannerSubtitle: {
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
    fontSize: 14,
  },
  bannerTapHint: {
    color: '#fff',
    opacity: 0.85,
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
  },
});
