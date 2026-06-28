import { StyleSheet, Text, View } from 'react-native';
import type { SunPavementWarning } from '@/src/services/pavement';

interface SunPavementWarningBannerProps {
  warning: SunPavementWarning;
}

export function SunPavementWarningBanner({ warning }: SunPavementWarningBannerProps) {
  const backgroundColor = warning.severity === 'unsafe' ? '#FFEBEE' : '#FFF8E1';
  const titleColor = warning.severity === 'unsafe' ? '#C62828' : '#F57F17';

  return (
    <View style={[styles.banner, { backgroundColor }]}>
      <Text style={[styles.title, { color: titleColor }]}>Direct sun — hot pavement</Text>
      <Text style={styles.message}>{warning.message}</Text>
      <Text style={styles.hint}>
        Stick to grass or shaded paths, or walk when UV is lower. Use the 7-second hand test before
        stepping on hard surfaces.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  message: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  hint: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
    marginTop: 8,
  },
});
