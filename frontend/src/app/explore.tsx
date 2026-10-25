import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { getExercises } from '@/services/api';
import type { Exercise } from '@/types/exercise';

export default function ExploreScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
  async function loadExercises() {
    try {
      const data = await getExercises();
      setExercises(data);
    } catch (err) {
      setError('Could not load exercises from the backend.');
    } finally {
      setLoading(false);
    }
  }

  loadExercises();
  }, []);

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
      <Text style={styles.title}>Exercise Library</Text>
      <Text style={styles.subtitle}>
        Exercises loaded from our Django backend
      </Text>

      <FlatList
        data={exercises}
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
});



