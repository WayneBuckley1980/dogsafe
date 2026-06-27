import { StyleSheet, Text, View } from 'react-native';
import { getExpoGoRequirementMessage, getAppRuntime, PROJECT_SDK_VERSION } from '@/src/utils/runtime';

export function ExpoCompatibilityBanner() {
  const message = getExpoGoRequirementMessage();
  const runtime = getAppRuntime();

  if (!message && runtime !== 'web') {
    return null;
  }

  return (
    <View style={styles.banner}>
      {message ? (
        <>
          <Text style={styles.title}>Expo Go compatibility</Text>
          <Text style={styles.body}>{message}</Text>
        </>
      ) : null}
      {runtime === 'web' ? (
        <Text style={styles.body}>
          Running in browser (SDK {PROJECT_SDK_VERSION}). Use Expo Go on your phone for GPS and
          notifications.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#E8EAF6',
    borderRadius: 8,
    padding: 10,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  title: {
    fontWeight: '700',
    color: '#283593',
    marginBottom: 4,
  },
  body: {
    fontSize: 12,
    color: '#3949AB',
    lineHeight: 17,
  },
});
