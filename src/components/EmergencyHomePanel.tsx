import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Location from 'expo-location';
import { EmergencyAdviceCard } from '@/src/components/EmergencyAdviceCard';
import { searchEmergencyTopics, type EmergencyTopic } from '@/src/services/emergencyAdvice';
import { getEmergencyLocationInfo, type EmergencyLocationInfo } from '@/src/services/emergencyLocation';
import { findNearestEmergencyVet, type EmergencyVetResult } from '@/src/services/emergencyVet';
import type { RegisteredVet } from '@/src/types/dog';

interface EmergencyHomePanelProps {
  onExpandAdvice?: () => void;
  /** Rendered between the first-aid card and call-vet buttons (e.g. Safe to Walk banner). */
  afterAdvice?: ReactNode;
  registeredVet?: RegisteredVet;
}

export function EmergencyHomePanel({ onExpandAdvice, afterAdvice, registeredVet }: EmergencyHomePanelProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [adviceExpanded, setAdviceExpanded] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<EmergencyTopic | null>(null);
  const [vet, setVet] = useState<EmergencyVetResult | null>(null);
  const [locationInfo, setLocationInfo] = useState<EmergencyLocationInfo | null>(null);
  const [loadingVet, setLoadingVet] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadLocationServices = useCallback(async () => {
    setLoadingVet(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setLocationInfo(null);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude, accuracy } = position.coords;

      const [vetResult, displayInfo] = await Promise.all([
        findNearestEmergencyVet(latitude, longitude),
        getEmergencyLocationInfo(latitude, longitude, accuracy ?? undefined),
      ]);

      setVet(vetResult);
      setLocationInfo(displayInfo);
    } catch {
      setLocationInfo(null);
    } finally {
      setLoadingVet(false);
    }
  }, []);

  useEffect(() => {
    void loadLocationServices();
  }, [loadLocationServices]);

  function handleQueryChange(text: string) {
    setQuery(text);
    setAdviceExpanded(true);
    onExpandAdvice?.();

    const trimmed = text.trim();
    if (!trimmed) {
      setSelectedTopic(null);
      return;
    }

    const results = searchEmergencyTopics(trimmed, t);
    if (results.length === 1) {
      setSelectedTopic(results[0]);
    } else {
      setSelectedTopic(null);
    }
  }

  function handleClearSearch() {
    setQuery('');
    setSelectedTopic(null);
    setAdviceExpanded(true);
    onExpandAdvice?.();
  }

  async function handleCallRegisteredVet() {
    const phone = registeredVet?.phone?.trim();
    if (!phone) return;
    await Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`);
  }

  async function handleCallVet() {
    if (vet?.phone) {
      await Linking.openURL(`tel:${vet.phone.replace(/\s+/g, '')}`);
      return;
    }

    Alert.alert(
      'Emergency vet',
      'No clinic phone number found nearby. Search for an emergency vet in Maps or call your registered practice.',
      [
        { text: 'Open Maps', onPress: () => void Linking.openURL('https://maps.google.com/?q=emergency+vet') },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }

  async function handleCopyLocation() {
    if (!locationInfo?.copyText) return;
    await Clipboard.setStringAsync(locationInfo.copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1000);
  }

  async function handleOpenInMaps() {
    if (!locationInfo?.mapsUrl) return;
    await Linking.openURL(locationInfo.mapsUrl);
  }

  async function handleShareLocation() {
    if (!locationInfo?.copyText) return;
    await Share.share({
      message: `My location (DogSafe emergency): ${locationInfo.copyText}`,
      url: Platform.OS === 'ios' ? locationInfo.mapsUrl : undefined,
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('emergency.searchPlaceholder')}
          placeholderTextColor="#888"
          value={query}
          onChangeText={handleQueryChange}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {query.length > 0 ? (
          <Pressable style={styles.clearButton} onPress={handleClearSearch} accessibilityLabel="Clear search">
            <Text style={styles.clearButtonText}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      <EmergencyAdviceCard
        searchQuery={query}
        expanded={adviceExpanded}
        onExpandedChange={setAdviceExpanded}
        onExpand={onExpandAdvice}
        onFindVet={handleCallVet}
        selectedTopic={selectedTopic}
        onSelectedTopicChange={setSelectedTopic}
      />

      {afterAdvice}

      {registeredVet?.phone?.trim() ? (
        <Pressable style={styles.registeredVetButton} onPress={handleCallRegisteredVet}>
          <Text style={styles.registeredVetButtonText}>
            📞 {registeredVet.name?.trim() || t('emergency.callYourVet')}
          </Text>
        </Pressable>
      ) : null}

      <Pressable style={styles.callButton} onPress={handleCallVet}>
        {loadingVet ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.callButtonText}>📞 {t('emergency.callNearestVets')}</Text>
        )}
      </Pressable>

      {locationInfo ? (
        <View style={styles.locationBox}>
          <View style={styles.locationHeader}>
            <Text style={styles.locationLabel}>{t('emergency.locationForVet')}</Text>
            {locationInfo.copyText ? (
              <Pressable onPress={handleCopyLocation} accessibilityLabel="Copy location">
                <Text style={styles.copyButton}>{copied ? t('common.copied', 'Copied!') : t('common.copy')}</Text>
              </Pressable>
            ) : null}
          </View>
          <Text style={styles.locationValue}>{locationInfo.label}</Text>
          {locationInfo.address ? (
            <Text style={styles.coordinatesLine}>{locationInfo.coordinates}</Text>
          ) : null}
          <Text style={styles.locationDetail}>{locationInfo.detail}</Text>
          <View style={styles.locationActions}>
            <Pressable style={styles.locationActionButton} onPress={handleOpenInMaps}>
              <Text style={styles.locationActionText}>{t('emergency.openMaps')}</Text>
            </Pressable>
            <Pressable style={styles.locationActionButton} onPress={handleShareLocation}>
              <Text style={styles.locationActionText}>{t('emergency.share')}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Text style={styles.locationUnavailable}>{t('emergency.locationUnavailable')}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFCDD2',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1a1a1a',
  },
  clearButton: {
    marginLeft: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFEBEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: {
    color: '#C62828',
    fontWeight: '800',
    fontSize: 16,
  },
  callButton: {
    backgroundColor: '#B71C1C',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
    minHeight: 48,
    justifyContent: 'center',
  },
  registeredVetButton: {
    backgroundColor: '#1565C0',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  registeredVetButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  callButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  locationBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E65100',
    textTransform: 'uppercase',
  },
  copyButton: {
    color: '#1565C0',
    fontWeight: '700',
    fontSize: 13,
  },
  locationValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 2,
    lineHeight: 22,
  },
  coordinatesLine: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
    fontVariant: ['tabular-nums'],
  },
  locationDetail: {
    fontSize: 12,
    color: '#555',
    lineHeight: 17,
    marginBottom: 8,
  },
  locationActions: {
    flexDirection: 'row',
    gap: 8,
  },
  locationActionButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  locationActionText: {
    color: '#E65100',
    fontWeight: '700',
    fontSize: 13,
  },
  locationUnavailable: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    lineHeight: 17,
  },
});
