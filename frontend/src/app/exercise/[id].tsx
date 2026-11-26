import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { getWorkoutExercises } from '@/services/workout-exercises';
import type { Exercise } from '@/types/exercise';

export default function ExerciseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
   
  useEffect(() => {
    let active = true; 

    async function loadExercise() {
        setLoading(true);
        setError('');
        setExercise(null);

        try {
            const data: Exercise[] = await getWorkoutExercises();
            const selected = data.find((item) => item.id === Number(id));

            if (!active) return;

            if (selected) {
                setExercise(selected);
            } else {
                setError('Exercise not found.');
            }
        } catch {
            if (active) {
                setError('Could not load the exercise details.');
            }
        } finally {
            if (active) {
                setLoading(false);
            }
        }
    }
    loadExercise();
    return () => {
        active = false; 
    };
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading exercise...</Text>
      </View>
    );
  }

  if (error || !exercise) {
    return (
      <View style={styles.center}>
        <Text>{error || 'Exercise not found.'}</Text>
      </View>
    );
  }

  return (
    <>
    <Stack.Screen options={{ title: exercise.name }} />
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{exercise.name}</Text>

      <Text>Level: {exercise.level}</Text>
      <Text>Category: {exercise.category}</Text>
      <Text>Duration: {exercise.estimated_duration} minutes</Text>
      <Text>Equipment: {exercise.equipment || 'Not specified'}</Text>
      <Text>Force: {exercise.force || 'Not specified'}</Text>
      <Text>Mechanic: {exercise.mechanic || 'Not specified'}</Text>
      <Text style={styles.sectionTitle}>Muscles</Text>
      <Text>Primary: {exercise.primary_muscles.join(', ') || 'None'}</Text>
      <Text>Secondary: {exercise.secondary_muscles.join(', ') || 'None'}</Text>

      <Text style={styles.sectionTitle}>Required Items</Text>
      <Text>
        {exercise.required_items.length > 0
          ? exercise.required_items.join(', ')
          : 'No additional equipment required'}
      </Text>

      <Text style={styles.sectionTitle}>Available Locations</Text>
      <Text>{exercise.locations.join(', ') || 'Not specified'}</Text>
      <Text style={styles.sectionTitle}>Fitness Goals</Text>
      <Text>{exercise.fitness_goals.join(', ') || 'Not specified'}</Text>
            <Text style={styles.sectionTitle}>Instructions</Text>

      {exercise.instructions.length > 0 ? (
        exercise.instructions.map((instruction, index) => (
          <Text key={index} style={styles.instruction}>
            {index + 1}. {instruction}
          </Text>
        ))
      ) : (
        <Text>No instructions available.</Text>
      )}
    </ScrollView>
    </>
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
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  instruction: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 10,
  },
});
