import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/src/context/AppContext';
import { LogCalendar } from '@/src/components/LogCalendar';
import { SwipeableRow } from '@/src/components/SwipeableRow';
import { formatDateTime } from '@/src/services/weather';
import { getLocalDateKey } from '@/src/storage/streak';
import { deleteWalkLog } from '@/src/storage/walkLogs';
import { formatTimeOptions } from '@/src/utils/timeFormat';
import { getIntlLocale } from '@/src/i18n/locale';

import type { WalkLogEntry } from '@/src/types/walkLog';

export default function WalkLogScreen() {
  const { t } = useTranslation();
  const {
    walkLogs,
    dogs,
    settings,
    location,
    streak,
    logWalk,
    updateWalkLogEntry,
    refreshWalkLogs,
  } = useApp();
  const insets = useSafeAreaInsets();
  const [notesModal, setNotesModal] = useState<WalkLogEntry | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const timezone = location?.timezone;
  const todayKey = getLocalDateKey(new Date(), timezone);
  const activeDateKey = selectedDateKey ?? todayKey;

  useEffect(() => {
    void refreshWalkLogs();
  }, [refreshWalkLogs]);

  const logDateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const entry of walkLogs) {
      keys.add(getLocalDateKey(new Date(entry.loggedAt), timezone));
    }
    return keys;
  }, [walkLogs, timezone]);

  const entriesForSelectedDay = useMemo(() => {
    return walkLogs.filter(
      (entry) => getLocalDateKey(new Date(entry.loggedAt), timezone) === activeDateKey,
    );
  }, [walkLogs, timezone, activeDateKey]);

  const selectedDayLabel = useMemo(() => {
    const [year, month, day] = activeDateKey.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (activeDateKey === todayKey) return t('common.today');
    return date.toLocaleDateString(getIntlLocale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: timezone,
    });
  }, [activeDateKey, todayKey, timezone, t]);

  const openNotes = useCallback((entry: WalkLogEntry) => {
    setNotesModal(entry);
    setNotesDraft(entry.notes ?? '');
  }, []);

  async function saveNotes() {
    if (!notesModal) return;
    await updateWalkLogEntry(notesModal.id, notesDraft);
    setNotesModal(null);
  }

  async function handleLogWalk() {
    await logWalk({
      type: 'walk',
      title: t('log.walkLogged'),
      dogIds: dogs.map((dog) => dog.id),
    });
  }

  function confirmDeleteEntry(entry: WalkLogEntry) {
    Alert.alert(t('log.deleteTitle'), t('log.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteWalkLog(entry.id);
          await refreshWalkLogs();
          if (notesModal?.id === entry.id) {
            setNotesModal(null);
          }
        },
      },
    ]);
  }

  function renderEntry(entry: WalkLogEntry) {
    return (
      <SwipeableRow
        onEdit={() => openNotes(entry)}
        onDelete={() => confirmDeleteEntry(entry)}
        deleteLabel={t('common.delete')}
      >
        <Pressable style={styles.entry} onPress={() => openNotes(entry)}>
          <View style={styles.entryHeader}>
            <Text style={styles.entryTitle}>
              {entry.type === 'walk' ? '🐾' : '🏠'} {entry.title}
            </Text>
            <Text style={styles.entryTime}>
              {formatDateTime(entry.loggedAt, timezone, formatTimeOptions(settings.timeFormat))}
            </Text>
          </View>
          {entry.notes ? (
            <Text style={styles.entryNotes} numberOfLines={2}>
              {entry.notes}
            </Text>
          ) : (
            <Text style={styles.entryHint}>{t('log.tapNotes')}</Text>
          )}
        </Pressable>
      </SwipeableRow>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={entriesForSelectedDay}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <Text style={styles.subtitle}>{t('log.subtitle')}</Text>

            <LogCalendar
              logDateKeys={logDateKeys}
              streak={streak}
              timezone={timezone}
              selectedDateKey={activeDateKey}
              onSelectDate={setSelectedDateKey}
            />

            <Pressable style={styles.primaryButton} onPress={handleLogWalk}>
              <Text style={styles.primaryButtonText}>{t('log.logWalk')}</Text>
            </Pressable>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{selectedDayLabel}</Text>
              {selectedDateKey && selectedDateKey !== todayKey ? (
                <Pressable onPress={() => setSelectedDateKey(null)}>
                  <Text style={styles.clearDayFilter}>{t('common.showToday')}</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {entriesForSelectedDay.length === 0 && walkLogs.length > 0
                ? t('log.emptyDay', { day: selectedDayLabel.toLowerCase() })
                : t('log.emptyAll')}
            </Text>
          </View>
        }
        renderItem={({ item }) => renderEntry(item)}
      />

      <Modal visible={notesModal !== null} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setNotesModal(null)}>
            <Pressable
              style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 16) }]}
              onPress={(event) => event.stopPropagation()}
            >
              <Text style={styles.modalTitle}>
                {notesModal?.type === 'activity' ? t('log.activityNotes') : t('log.walkNotes')}
              </Text>
              <TextInput
                style={styles.notesInput}
                multiline
                placeholder={t('log.notesPlaceholder')}
                value={notesDraft}
                onChangeText={setNotesDraft}
                autoFocus
              />
              <View style={styles.modalActions}>
                <Pressable style={styles.secondaryButton} onPress={() => setNotesModal(null)}>
                  <Text style={styles.secondaryButtonText}>{t('common.cancel')}</Text>
                </Pressable>
                <Pressable style={styles.primaryButton} onPress={saveNotes}>
                  <Text style={styles.primaryButtonText}>{t('common.save')}</Text>
                </Pressable>
              </View>
              {notesModal ? (
                <Pressable
                  style={styles.deleteButton}
                  onPress={() => confirmDeleteEntry(notesModal)}
                >
                  <Text style={styles.deleteButtonText}>{t('log.deleteEntry')}</Text>
                </Pressable>
              ) : null}
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  subtitle: {
    color: '#666',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  clearDayFilter: {
    color: '#1565C0',
    fontWeight: '600',
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: '#1565C0',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  empty: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
  },
  entry: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 6,
  },
  entryTitle: {
    fontWeight: '700',
    flex: 1,
  },
  entryTime: {
    fontSize: 12,
    color: '#777',
  },
  entryNotes: {
    color: '#444',
    lineHeight: 20,
  },
  entryHint: {
    color: '#1565C0',
    fontSize: 13,
    fontWeight: '600',
  },
  modalRoot: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    minHeight: 120,
    maxHeight: 220,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#1565C0',
    fontWeight: '700',
  },
  deleteButton: {
    marginTop: 12,
    alignItems: 'center',
    padding: 8,
  },
  deleteButtonText: {
    color: '#C62828',
    fontWeight: '600',
  },
});
