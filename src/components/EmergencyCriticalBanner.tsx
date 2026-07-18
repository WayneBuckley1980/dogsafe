import { StyleSheet, Text, View } from 'react-native';
import { SEEK_IMMEDIATE_VET_BANNER } from '@/src/services/emergencyAdvice';

export function EmergencyCriticalBanner() {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.text}>{SEEK_IMMEDIATE_VET_BANNER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FF6F00',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#E65100',
  },
  text: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
