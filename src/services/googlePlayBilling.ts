import { Platform } from 'react-native';
import { getAvailablePurchases, initConnection, purchaseUpdatedListener } from 'expo-iap';

let billingReady = false;

/**
 * Connects to Google Play Billing on Android so promo-code redemptions and
 * out-of-app purchases are handled. Required by Play Console for paid-app promos.
 */
export async function initializeGooglePlayBilling(): Promise<void> {
  if (Platform.OS !== 'android' || billingReady) return;

  try {
    await initConnection();
    billingReady = true;

    purchaseUpdatedListener(async () => {
      try {
        await getAvailablePurchases();
      } catch {
        // Ignore — best-effort sync for promo redemptions.
      }
    });

    await getAvailablePurchases();
  } catch {
    // Emulator, sideload, or Play Store unavailable.
  }
}
