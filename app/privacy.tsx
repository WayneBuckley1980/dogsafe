import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';

export default function PrivacyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Privacy Policy' }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.updated}>Last updated: June 24, 2026</Text>

        <Text style={styles.paragraph}>
          DogSafe helps dog owners check whether conditions are safe for walking their dogs. This
          policy explains what information the app uses and how it is handled.
        </Text>

        <Text style={styles.heading}>Information we collect</Text>
        <Text style={styles.bullet}>
          • Location — When you allow GPS access or search for a city, we use coordinates to fetch
          weather from Open-Meteo. Location is sent only to that weather service, not to our
          servers.
        </Text>
        <Text style={styles.bullet}>
          • Dog profiles — Names, breeds, size, and age you enter are stored locally on your device.
        </Text>
        <Text style={styles.bullet}>
          • App settings — Preferences such as temperature units and notification toggles are stored
          locally on your device.
        </Text>

        <Text style={styles.heading}>Information we do not collect</Text>
        <Text style={styles.bullet}>• We do not operate a backend server for DogSafe.</Text>
        <Text style={styles.bullet}>• We do not sell personal data.</Text>
        <Text style={styles.bullet}>• We do not require an account to use the app.</Text>

        <Text style={styles.heading}>Third-party services</Text>
        <Text style={styles.paragraph}>
          Weather data is provided by Open-Meteo (open-meteo.com). Their privacy practices apply to
          weather API requests.
        </Text>

        <Text style={styles.heading}>Notifications</Text>
        <Text style={styles.paragraph}>
          On iOS and Android, you may enable local notifications for heat alerts and walk reminders.
          These are scheduled on your device only.
        </Text>

        <Text style={styles.heading}>Contact</Text>
        <Text style={styles.paragraph}>
          Questions: wayne.buckley@hotmail.co.uk
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FC' },
  content: { padding: 20, paddingBottom: 40 },
  updated: { color: '#666', fontSize: 13, marginBottom: 16 },
  heading: { fontSize: 18, fontWeight: '700', color: '#1565C0', marginTop: 20, marginBottom: 8 },
  paragraph: { fontSize: 15, lineHeight: 22, color: '#222' },
  bullet: { fontSize: 15, lineHeight: 22, color: '#222', marginBottom: 8, paddingLeft: 4 },
});
