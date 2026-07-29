import { Alert } from 'react-native';
import i18n from '@/src/i18n/instance';

export function confirmDogRemoval(dogName: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      i18n.t('dogs.removeTitle'),
      i18n.t('dogs.removeMessage', { name: dogName }),
      [
        { text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
        { text: i18n.t('common.remove'), style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
