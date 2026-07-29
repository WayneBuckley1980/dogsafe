import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { buildWeekStreakDisplay } from '@/src/storage/streak';
import type { StreakState } from '@/src/types/walkLog';

export const APP_BLUE = '#1565C0';
export const STREAK_GOLD = '#D4AF37';

const WELCOME_VISIBLE_MS = 2000;
const STREAK_VISIBLE_MS = 2000;

interface StreakBarProps {
  streak: StreakState;
  timezone?: string;
}

export function StreakBar({ streak, timezone }: StreakBarProps) {
  const { t } = useTranslation();
  const week = buildWeekStreakDisplay(streak.openDates, timezone);
  const streakLabel =
    streak.totalStreak === 1
      ? t('streak.dayStreak', { count: streak.totalStreak })
      : t('streak.daysStreak', { count: streak.totalStreak });

  return (
    <View style={styles.container}>
      <View style={styles.weekRow}>
        {week.map((day) => (
          <View key={day.dateKey} style={styles.dayCell}>
            {day.opened ? (
              <Ionicons name="paw" size={16} color={STREAK_GOLD} />
            ) : (
              <Text style={styles.pawInactive}>·</Text>
            )}
            <Text style={styles.dayLabel}>{day.label}</Text>
          </View>
        ))}
        <Text style={styles.streakCount}>{streakLabel}</Text>
      </View>
    </View>
  );
}

interface PawBurstAnimationProps {
  visible: boolean;
  onFinished?: () => void;
}

/** Welcome paw — app blue, on screen ~2 seconds. */
export function PawBurstAnimation({ visible, onFinished }: PawBurstAnimationProps) {
  const scale = useSharedValue(0.4);
  const opacity = useSharedValue(0);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    if (!visible) return;
    scale.value = 0.4;
    opacity.value = 0;
    scale.value = withSequence(
      withTiming(1.15, { duration: 320, easing: Easing.out(Easing.back(1.8)) }),
      withDelay(WELCOME_VISIBLE_MS, withTiming(1, { duration: 200 })),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 280 }),
      withDelay(WELCOME_VISIBLE_MS, withTiming(0, { duration: 450 }, () => {
        if (onFinishedRef.current) runOnJS(onFinishedRef.current)();
      })),
    );
  }, [visible, opacity, scale]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!visible) return null;

  return (
    <View style={styles.burstOverlay} pointerEvents="none">
      <Animated.View style={[styles.welcomePawWrap, style]}>
        <Ionicons name="paw" size={108} color={APP_BLUE} />
      </Animated.View>
    </View>
  );
}

interface StreakCelebrationAnimationProps {
  visible: boolean;
  streakDays: number;
  onFinished?: () => void;
}

/** MyFitnessPal-style streak celebration — blue badge, golden ring, after welcome paw. */
export function StreakCelebrationAnimation({
  visible,
  streakDays,
  onFinished,
}: StreakCelebrationAnimationProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const ringScale = useSharedValue(0.85);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  const label =
    streakDays === 1
      ? t('streak.dayStreak', { count: streakDays })
      : t('streak.daysStreak', { count: streakDays });

  useEffect(() => {
    if (!visible) return;
    scale.value = 0.5;
    opacity.value = 0;
    ringScale.value = 0.85;
    scale.value = withSequence(
      withTiming(1.08, { duration: 380, easing: Easing.out(Easing.back(1.6)) }),
      withTiming(1, { duration: 180 }),
      withDelay(STREAK_VISIBLE_MS, withTiming(0.92, { duration: 300 })),
    );
    ringScale.value = withSequence(
      withTiming(1.12, { duration: 420, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 200 }),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 300 }),
      withDelay(STREAK_VISIBLE_MS, withTiming(0, { duration: 500 }, () => {
        if (onFinishedRef.current) runOnJS(onFinishedRef.current)();
      })),
    );
  }, [visible, opacity, ringScale, scale]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
  }));

  if (!visible || streakDays < 1) return null;

  return (
    <View style={styles.burstOverlay} pointerEvents="none">
      <Animated.View style={[styles.streakCelebration, badgeStyle]}>
        <Animated.View style={[styles.streakRing, ringStyle]}>
          <View style={styles.streakBadge}>
            <Ionicons name="paw" size={44} color="#FFFFFF" />
          </View>
        </Animated.View>
        <Text style={styles.streakNumber}>{streakDays}</Text>
        <Text style={styles.streakLabel}>{label}</Text>
      </Animated.View>
    </View>
  );
}

interface HappyDogToastProps {
  visible: boolean;
  message?: string;
  onFinished?: () => void;
}

export function HappyDogToast({
  visible,
  message = 'Nice one!',
  onFinished,
}: HappyDogToastProps) {
  const translateY = useSharedValue(40);
  const opacity = useSharedValue(0);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    if (!visible) return;
    translateY.value = 40;
    opacity.value = 0;
    translateY.value = withSequence(
      withTiming(-8, { duration: 260, easing: Easing.out(Easing.back(1.5)) }),
      withDelay(900, withTiming(20, { duration: 280 })),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 200 }),
      withDelay(900, withTiming(0, { duration: 280 }, () => {
        if (onFinishedRef.current) runOnJS(onFinishedRef.current)();
      })),
    );
  }, [visible, opacity, translateY]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <View style={styles.toastOverlay} pointerEvents="none">
      <Animated.View style={[styles.toast, style]}>
        <Text style={styles.toastEmoji}>🐶</Text>
        <Text style={styles.toastText}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E3F2FD',
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dayCell: {
    alignItems: 'center',
    minWidth: 28,
  },
  pawInactive: {
    fontSize: 16,
    color: '#ccc',
    lineHeight: 20,
  },
  dayLabel: {
    fontSize: 10,
    color: '#777',
    fontWeight: '600',
  },
  streakCount: {
    marginLeft: 'auto',
    fontSize: 13,
    fontWeight: '800',
    color: APP_BLUE,
  },
  burstOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    elevation: 100,
  },
  welcomePawWrap: {
    shadowColor: APP_BLUE,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  streakCelebration: {
    alignItems: 'center',
  },
  streakRing: {
    borderRadius: 80,
    borderWidth: 5,
    borderColor: STREAK_GOLD,
    padding: 4,
    marginBottom: 12,
    shadowColor: STREAK_GOLD,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  streakBadge: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: APP_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakNumber: {
    fontSize: 42,
    fontWeight: '900',
    color: APP_BLUE,
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  toastOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
    zIndex: 30,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: APP_BLUE,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  toastEmoji: {
    fontSize: 24,
  },
  toastText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
