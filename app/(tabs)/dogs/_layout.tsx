import { Stack } from 'expo-router';

export default function DogsLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Dogs', headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: 'Dog Profile' }} />
    </Stack>
  );
}
