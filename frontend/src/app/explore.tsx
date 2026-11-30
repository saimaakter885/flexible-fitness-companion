import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { getWorkoutExercises } from '@/services/workout-exercises';
import type { Exercise } from '@/types/exercise';

export default function ExploreScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);

useEffect(() => {
  async function loadFavorites() {
    try {
      const savedFavorites = await AsyncStorage.getItem('favoriteExercises');

      if (savedFavorites !== null) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setFavoritesLoaded(true);
    }
  }

  loadFavorites();
}, []);

useEffect(() => {
  if (!favoritesLoaded) return;

  async function saveFavorites() {
    try {
      await AsyncStorage.setItem(
        'favoriteExercises',
        JSON.stringify(favorites)
      );
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  }

  saveFavorites();
}, [favorites, favoritesLoaded]);

  useEffect(() => {
  async function loadExercises() {
    try {
      const data = await getWorkoutExercises();
      setExercises(data);
    } catch {
      setError('Could not load the exercise library.');
    } finally {
      setLoading(false);
    }
  }

  loadExercises();
  }, []);

  const categories = [
  'all',
  ...Array.from(new Set(exercises.map((exercise) => exercise.category)))
    .filter(Boolean)
    .sort(),
];
  const toggleFavorite = (id: number) => {
  setFavorites((current) =>
    current.includes(id)
      ? current.filter((favoriteId) => favoriteId !== id)
      : [...current, id]
  );
};
  const filteredExercises = exercises.filter((exercise) => {
  const matchesSearch = exercise.name
    .toLowerCase()
    .includes(searchQuery.trim().toLowerCase());

  const matchesLevel =
  selectedLevel === 'all' || exercise.level === selectedLevel;

  const matchesCategory =
  selectedCategory === 'all' ||
  exercise.category === selectedCategory;

  const matchesFavorites =
  !showFavoritesOnly || favorites.includes(exercise.id);

  return matchesSearch && matchesLevel && matchesCategory && matchesFavorites;  
});

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large"/>
        <Text>Loading exercises...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
     

<FlatList
  data={filteredExercises}
  ListHeaderComponent={
  <View>
    <Text style={styles.title}>Exercise Library</Text>
      <Text style={styles.subtitle}>
        Exercises loaded from our Django backend
      </Text>

      <TextInput
  style={styles.searchInput}
  placeholder="Search exercises..."
  value={searchQuery}
  onChangeText={setSearchQuery}
  autoCapitalize="none"
/>
<View style={styles.filterRow}>
  {['all', 'beginner', 'intermediate', 'expert'].map((level) => (
    <Pressable
      key={level}
      onPress={() => setSelectedLevel(level)}
      style={[
        styles.filterButton,
        selectedLevel === level && styles.activeFilter,
      ]}
    >
      <Text
        style={[
          styles.filterText,
          selectedLevel === level && styles.activeFilterText,
        ]}
      >
        {level === 'all'
          ? 'All Levels'
          : level.charAt(0).toUpperCase() + level.slice(1)}
      </Text>
    </Pressable>
  ))}
</View>

<Text style={styles.filterLabel}>Category</Text>

<View style={styles.filterRow}>
  {categories.map((category) => (
    <Pressable
      key={category}
      onPress={() => setSelectedCategory(category)}
      style={[
        styles.filterButton,
        selectedCategory === category && styles.activeFilter,
      ]}
    >
      <Text
        style={[
          styles.filterText,
          selectedCategory === category && styles.activeFilterText,
        ]}
      >
        {category === 'all' ? 'All Categories' : category}
      </Text>
    </Pressable>
  ))}
</View>

<Pressable
  onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
  style={[
    styles.filterButton,
    { marginBottom: 16 },
    showFavoritesOnly && styles.activeFilter,
  ]}
>
  <Text
    style={[
      styles.filterText,
      showFavoritesOnly && styles.activeFilterText,
    ]}
  >
    {showFavoritesOnly ? '★ Showing Favorites' : '☆ Show Favorites Only'}
  </Text>
</Pressable>

  </View>
} 
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
              style={({ pressed }) => [
                styles.card,
                pressed && { backgroundColor: '#d1d5db' },
              ]}
              onPress={() =>
                  router.push({
                    pathname: '/exercise/[id]',
                    params: { id: String(item.id) },
                  })
              }
          >
            <Pressable
  onPress={(event) => {
    event.stopPropagation();
    toggleFavorite(item.id);
  }}
  style={{ alignSelf: 'flex-end', padding: 8 }}
>
  <Text style={{ fontSize: 26 }}>
    {favorites.includes(item.id) ? '★' : '☆'}
  </Text>
</Pressable>

            <Text style={styles.name}>{item.name}</Text>
            <Text>Level: {item.level}</Text>
            <Text>Category: {item.category}</Text>
            <Text>Duration: {item.estimated_duration} minutes</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text>No exercises found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },

  searchInput: {
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 8,
  padding: 12,
  fontSize: 16,
  marginBottom: 16,
  backgroundColor: '#fff',
},

  card: {
    padding: 15,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#f2f2f2',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },

    filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f2f2f2',
  },
  activeFilter: {
    backgroundColor: '#2563eb',
  },
  filterText: {
    fontSize: 14,
    color: '#333',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  filterLabel: {
  fontSize: 16,
  fontWeight: 'bold',
  marginBottom: 8,
},

});


