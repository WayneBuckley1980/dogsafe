import { Alert } from 'react-native';

export function confirmDogRemoval(dogName: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      'Remove dog?',
      `Remove ${dogName} from your household? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Remove', style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
