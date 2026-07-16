import { useCallback, useEffect, useState } from 'react';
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

interface EmergencyHomePanelProps {
  onExpandAdvice?: () => void;
}

export function EmergencyHomePanel({ onExpandAdvice }: EmergencyHomePanelProps) {
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<EmergencyTopic | null>(null);
  const [vet, setVet] = useState<EmergencyVetResult | null>(null);
  const [locationInfo, setLocationInfo] = useState<EmergencyLocationInfo | null>(null);
  const [loadingVet, setLoadingVet] = useState(false);
  const [copied, setCopied] = useState(false);

  const searchResults = query.trim() ? searchEmergencyTopics(query) : [];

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

  function handleSelectSearchResult(topic: EmergencyTopic) {
    setSelectedTopic(topic);
    onExpandAdvice?.();
  }

  const vetLabel = vet?.name
    ? `📞 Call ${vet.name}${vet.distanceKm ? ` (${vet.distanceKm.toFixed(1)} km)` : ''}`
    : '🚨 Call nearest emergency vet';

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search symptoms or emergencies (e.g., chocolate, bee sting)…"
          placeholderTextColor="#888"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {query.length > 0 ? (
          <Pressable style={styles.clearButton} onPress={() => setQuery('')} accessibilityLabel="Clear search">
            <Text style={styles.clearButtonText}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {query.trim() ? (
        <View style={styles.resultsBox}>
          {searchResults.length > 0 ? (
            searchResults.map((topic) => (
              <Pressable key={topic.id} style={styles.resultRow} onPress={() => handleSelectSearchResult(topic)}>
                <Text style={styles.resultEmoji}>{topic.emoji}</Text>
                <View style={styles.resultText}>
                  <Text style={styles.resultTitle}>{topic.title}</Text>
                  <Text style={styles.resultSummary}>{topic.summary}</Text>
                </View>
              </Pressable>
            ))
          ) : (
            <View style={styles.noResults}>
              <Text style={styles.noResultsText}>No match found for that search.</Text>
              <Pressable style={styles.noResultsButton} onPress={handleCallVet}>
                <Text style={styles.noResultsButtonText}>Can't find it? Tap for emergency vet contact</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : null}

      <Pressable style={styles.callButton} onPress={handleCallVet}>
        {loadingVet ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.callButtonText}>{vetLabel}</Text>
        )}
      </Pressable>

      {locationInfo ? (
        <View style={styles.locationBox}>
          <View style={styles.locationHeader}>
            <Text style={styles.locationLabel}>Your location for the vet</Text>
            {locationInfo.copyText ? (
              <Pressable onPress={handleCopyLocation} accessibilityLabel="Copy location">
                <Text style={styles.copyButton}>{copied ? 'Copied!' : 'Copy'}</Text>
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
              <Text style={styles.locationActionText}>Open in Maps</Text>
            </Pressable>
            <Pressable style={styles.locationActionButton} onPress={handleShareLocation}>
              <Text style={styles.locationActionText}>Share</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Text style={styles.locationUnavailable}>
          Enable location to find the nearest vet and share where you are.
        </Text>
      )}

      <EmergencyAdviceCard
        searchQuery={query}
        onExpand={onExpandAdvice}
        onFindVet={handleCallVet}
        externalSelectedTopic={selectedTopic}
        onSelectedTopicChange={setSelectedTopic}
      />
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
  resultsBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFCDD2',
    marginBottom: 10,
    overflow: 'hidden',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultEmoji: {
    fontSize: 20,
  },
  resultText: {
    flex: 1,
  },
  resultTitle: {
    fontWeight: '800',
    color: '#1a1a1a',
    fontSize: 14,
  },
  resultSummary: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  noResults: {
    padding: 12,
  },
  noResultsText: {
    color: '#666',
    marginBottom: 8,
  },
  noResultsButton: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 10,
  },
  noResultsButtonText: {
    color: '#C62828',
    fontWeight: '700',
    fontSize: 13,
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
