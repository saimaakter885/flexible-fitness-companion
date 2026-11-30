import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';

import { useAuth } from '@/context/auth-context';
import { deleteExercise } from '@/services/api';
import { getWorkoutExercises } from '@/services/workout-exercises';
import type { Exercise } from '@/types/exercise';

export default function ExploreScreen() {
  const { refresh } = useLocalSearchParams<{ refresh?: string}>();
  const { isAdmin } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [menuExerciseId, setMenuExerciseId] = useState<number | null>(null);
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadExercises = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setExercises(await getWorkoutExercises());
    } catch {
      setError('Could not load the exercise library.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExercises();
  }, [loadExercises, refresh]);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const savedFavorites = await AsyncStorage.getItem('favoriteExercises');
        if (savedFavorites !== null) setFavorites(JSON.parse(savedFavorites) as number[]);
      } catch (favoriteError) {
        console.error('Error loading favorites:', favoriteError);
      } finally {
        setFavoritesLoaded(true);
      }
    }
    void loadFavorites();
  }, []);

  useEffect(() => {
    if (!favoritesLoaded) return;
    AsyncStorage.setItem('favoriteExercises', JSON.stringify(favorites))
      .catch((favoriteError) => console.error('Error saving favorites:', favoriteError));
  }, [favorites, favoritesLoaded]);

  const categories = useMemo(() => [
    'all',
    ...Array.from(new Set(exercises.map((exercise) => exercise.category))).filter(Boolean).sort(),
  ], [exercises]);

  const filteredExercises = useMemo(() => exercises.filter((exercise) => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesLevel = selectedLevel === 'all' || exercise.level === selectedLevel;
    const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory;
    const matchesFavorites = !showFavoritesOnly || favorites.includes(exercise.id);
    return matchesSearch && matchesLevel && matchesCategory && matchesFavorites;
  }), [exercises, favorites, searchQuery, selectedCategory, selectedLevel, showFavoritesOnly]);

  function toggleFavorite(id: number) {
    setFavorites((current) => current.includes(id)
      ? current.filter((favoriteId) => favoriteId !== id)
      : [...current, id]);
  }

  async function confirmDelete() {
    if (!exerciseToDelete || isDeleting) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteExercise(exerciseToDelete.exercise_id);
      setExercises((current) => current.filter((exercise) => exercise.id !== exerciseToDelete.id));
      setFavorites((current) => current.filter((id) => id !== exerciseToDelete.id));
      setExerciseToDelete(null);
      setMenuExerciseId(null);
      await loadExercises();
    } catch (deleteFailure) {
      setDeleteError(deleteFailure instanceof Error ? deleteFailure.message : 'Could not delete exercise.');
    } finally {
      setIsDeleting(false);
    }
  }

  if (loading && exercises.length === 0) {
    return <View style={styles.center}><ActivityIndicator size="large" /><Text>Loading exercises...</Text></View>;
  }

  if (error && exercises.length === 0) {
    return (
      <View style={styles.center}>
        <Text>{error}</Text>
        <Pressable onPress={loadExercises} style={styles.addButton}><Text style={styles.addButtonText}>Try Again</Text></Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
       contentContainerStyle={styles.listContent}
       data={filteredExercises}
       ListHeaderComponent={
        <View>
         <View style={styles.titleRow}>
          <View style={styles.titleGroup}>
          <Text style={styles.title}>Exercise Library</Text>
          <Text style={styles.subtitle}>Exercises loaded from our Django backend</Text>
         </View>
        {isAdmin ? (
          <Pressable onPress={() => router.push('/exercise/manage' as Href)} style={styles.addButton}>
            <Text style={styles.addButtonText}>Add Exercise</Text>
          </Pressable>
        ) : null}
      </View>

      <TextInput autoCapitalize="none" onChangeText={setSearchQuery} placeholder="Search exercises..." style={styles.searchInput} value={searchQuery} />

      <View style={styles.filterRow}>
        {['all', 'beginner', 'intermediate', 'expert'].map((level) => (
          <FilterButton active={selectedLevel === level} key={level} label={level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)} onPress={() => setSelectedLevel(level)} />
        ))}
      </View>

      <Text style={styles.filterLabel}>Category</Text>
      <View style={styles.filterRow}>
        {categories.map((category) => (
          <FilterButton active={selectedCategory === category} key={category} label={category === 'all' ? 'All Categories' : category} onPress={() => setSelectedCategory(category)} />
        ))}
      </View>

      <FilterButton active={showFavoritesOnly} label={showFavoritesOnly ? '★ Showing Favorites' : '☆ Show Favorites Only'} onPress={() => setShowFavoritesOnly((current) => !current)} />

      {error ? <Text style={styles.inlineError}>{error}</Text> : null}
    </View>
    }
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={<Text>No exercises found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardActions}>
              <Pressable hitSlop={8} onPress={() => toggleFavorite(item.id)} style={styles.iconButton}>
                <Text style={styles.favorite}>{favorites.includes(item.id) ? '★' : '☆'}</Text>
              </Pressable>
              {isAdmin ? (
                <Pressable accessibilityLabel={`Manage ${item.name}`} hitSlop={8} onPress={() => setMenuExerciseId((current) => current === item.id ? null : item.id)} style={styles.iconButton}>
                  <Text style={styles.menuDots}>⋯</Text>
                </Pressable>
              ) : null}
            </View>

            {isAdmin && menuExerciseId === item.id ? (
              <View style={styles.adminMenu}>
                <Pressable onPress={() => router.push(`/exercise/manage?exerciseId=${encodeURIComponent(item.exercise_id)}` as Href)} style={styles.menuAction}>
                  <Text style={styles.menuActionText}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => { setDeleteError(''); setExerciseToDelete(item); }} style={styles.menuAction}>
                  <Text style={styles.deleteMenuText}>Delete</Text>
                </Pressable>
              </View>
            ) : null}

            <Pressable onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: String(item.id) } })} style={({ pressed }) => [styles.cardContent, pressed && styles.cardPressed]}>
              <Text style={styles.name}>{item.name}</Text>
              <Text>Level: {item.level}</Text>
              <Text>Category: {item.category}</Text>
              <Text>Duration: {item.estimated_duration} minutes</Text>
            </Pressable>
          </View>
        )}
      />

      <Modal animationType="fade" onRequestClose={() => !isDeleting && setExerciseToDelete(null)} transparent visible={exerciseToDelete !== null}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete exercise?</Text>
            <Text style={styles.modalBody}>{exerciseToDelete ? `Remove “${exerciseToDelete.name}” from the shared Exercise Library?` : ''}</Text>
            {deleteError ? <Text style={styles.inlineError}>{deleteError}</Text> : null}
            <View style={styles.modalActions}>
              <Pressable disabled={isDeleting} onPress={() => setExerciseToDelete(null)} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable disabled={isDeleting} onPress={confirmDelete} style={[styles.confirmDeleteButton, isDeleting && styles.disabled]}>
                <Text style={styles.confirmDeleteText}>{isDeleting ? 'Deleting…' : 'Delete'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function FilterButton({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.filterButton, active && styles.activeFilter]}>
      <Text style={[styles.filterText, active && styles.activeFilterText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  center: { alignItems: 'center', flex: 1, gap: 12, justifyContent: 'center' },
  titleRow: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  titleGroup: { flex: 1 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 20 },
  addButton: { backgroundColor: '#2563a6', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11 },
  addButtonText: { color: '#fff', fontWeight: '800' },
  searchInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16, backgroundColor: '#fff' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  filterButton: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, backgroundColor: '#f2f2f2' },
  activeFilter: { backgroundColor: '#2563eb' },
  filterText: { fontSize: 14, color: '#333' },
  activeFilterText: { color: '#fff', fontWeight: 'bold' },
  filterLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  listContent: { paddingTop: 16, paddingBottom: 28 },
  card: { marginBottom: 12, borderRadius: 8, backgroundColor: '#f2f2f2', overflow: 'hidden' },
  cardActions: { alignItems: 'center', flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 8, paddingTop: 6 },
  iconButton: { alignItems: 'center', justifyContent: 'center', minHeight: 38, minWidth: 38 },
  favorite: { fontSize: 26 },
  menuDots: { color: '#28343f', fontSize: 28, fontWeight: '800', lineHeight: 28 },
  adminMenu: { alignSelf: 'flex-end', backgroundColor: '#fff', borderColor: '#d7dde3', borderRadius: 8, borderWidth: 1, marginRight: 10, paddingVertical: 3, width: 110 },
  menuAction: { paddingHorizontal: 14, paddingVertical: 10 },
  menuActionText: { color: '#2563a6', fontWeight: '700' },
  deleteMenuText: { color: '#b42318', fontWeight: '700' },
  cardContent: { paddingBottom: 15, paddingHorizontal: 15, paddingTop: 5 },
  cardPressed: { backgroundColor: '#d1d5db' },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  inlineError: { color: '#b42318', lineHeight: 20, marginTop: 10 },
  modalBackdrop: { alignItems: 'center', backgroundColor: 'rgba(23,33,43,0.5)', flex: 1, justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: '#fff', borderRadius: 16, maxWidth: 430, padding: 22, width: '100%' },
  modalTitle: { color: '#17212b', fontSize: 21, fontWeight: '800' },
  modalBody: { color: '#66727d', lineHeight: 21, marginTop: 9 },
  modalActions: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 22 },
  cancelButton: { backgroundColor: '#e7ebf0', borderRadius: 9, paddingHorizontal: 16, paddingVertical: 11 },
  cancelText: { color: '#44515d', fontWeight: '800' },
  confirmDeleteButton: { backgroundColor: '#b42318', borderRadius: 9, paddingHorizontal: 16, paddingVertical: 11 },
  confirmDeleteText: { color: '#fff', fontWeight: '800' },
  disabled: { opacity: 0.55 },
});
