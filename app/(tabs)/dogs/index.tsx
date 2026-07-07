import { useCallback } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useApp } from '@/src/context/AppContext';
import { SwipeableRow } from '@/src/components/SwipeableRow';
import { deleteDogProfile } from '@/src/storage/dogProfiles';
import { confirmDogRemoval } from '@/src/utils/confirmDogRemoval';
import { formatAgeGroup, formatSize, getDogDisplayBreed } from '@/src/utils/breeds';

export default function DogsScreen() {
  const { dogs, refreshDogs } = useApp();

  useFocusEffect(
    useCallback(() => {
      refreshDogs();
    }, [refreshDogs]),
  );

  async function handleDelete(id: string, name: string) {
    const confirmed = await confirmDogRemoval(name);
    if (!confirmed) return;

    const removed = await deleteDogProfile(id);
    if (!removed) {
      Alert.alert('Could not remove dog', 'Please try again.');
      return;
    }
    await refreshDogs();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Dogs</Text>

      <FlatList
        style={styles.list}
        data={dogs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No dogs yet</Text>
            <Text style={styles.emptyText}>Add profiles for each dog in your household.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <SwipeableRow
            onEdit={() => router.push(`/dogs/${item.id}`)}
            onDelete={() => handleDelete(item.id, item.name)}
            deleteLabel="Remove"
          >
            <View style={styles.card}>
              <View style={styles.cardTop}>
                {item.photoUri ? (
                  <Image source={{ uri: item.photoUri }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                  </View>
                )}
                <Pressable style={styles.cardBody} onPress={() => router.push(`/dogs/${item.id}`)}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>
                    {getDogDisplayBreed(item)} · {formatSize(item.size)} · {formatAgeGroup(item.ageGroup)}
                  </Text>
                </Pressable>
              </View>
              <View style={styles.actions}>
                <Pressable onPress={() => router.push(`/dogs/${item.id}`)}>
                  <Text style={styles.edit}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => handleDelete(item.id, item.name)}>
                  <Text style={styles.delete}>Remove</Text>
                </Pressable>
              </View>
            </View>
          </SwipeableRow>
        )}
      />

      <View style={styles.footer}>
        <Pressable style={styles.addButton} onPress={() => router.push('/dogs/new')}>
          <Text style={styles.addButtonText}>+ Add dog</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 12,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 20,
  },
  addButton: {
    backgroundColor: '#1565C0',
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
    minWidth: 200,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 17,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E3F2FD',
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
  },
  meta: {
    color: '#666',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  edit: {
    color: '#1565C0',
    fontWeight: '700',
  },
  delete: {
    color: '#C62828',
    fontWeight: '700',
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptyText: {
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },
});
