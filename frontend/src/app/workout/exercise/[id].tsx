import { router, type Href, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useWorkout } from '@/context/workout-context';

export default function GeneratedExerciseDetailsScreen() {
  const { id, source, workoutId } = useLocalSearchParams<{ id: string; source?: string; workoutId?: string }>();
  const { acceptedWorkouts, cancelPreview, preview } = useWorkout();
  const workout = source === 'preview'
    ? preview?.workout
    : acceptedWorkouts.find((item) => item.id === workoutId)?.workout;
  const exercise = workout?.exercises.find((item) => item.exercise.id === Number(id))?.exercise;
  const fallbackRoute = source === 'preview' ? '/workout/preview' : workoutId ? `/workout/details/${workoutId}` : '/schedule';

  if (!exercise) {
    return <View style={styles.empty}><Text style={styles.title}>Exercise not found</Text><Back href={fallbackRoute as Href} /></View>;
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{exercise.name}</Text>
      <Text style={styles.meta}>Level: {exercise.level || 'Not specified'}</Text>
      <Text style={styles.meta}>Category: {exercise.category || 'Not specified'}</Text>
      <Text style={styles.meta}>Equipment: {exercise.equipment || 'No equipment specified'}</Text>
      <Text style={styles.heading}>Muscles</Text>
      <Text style={styles.body}>Primary: {exercise.primary_muscles?.join(', ') || 'Not specified'}</Text>
      <Text style={styles.body}>Secondary: {exercise.secondary_muscles?.join(', ') || 'None'}</Text>
      <Text style={styles.heading}>Instructions</Text>
      {exercise.instructions?.length ? exercise.instructions.map((instruction, index) => (
        <Text key={`${exercise.id}-${index}`} style={styles.instruction}>{index + 1}. {instruction}</Text>
      )) : <Text style={styles.body}>No instructions are available for this exercise.</Text>}
      <Back href={fallbackRoute as Href} />
      {source === 'preview' ? (
        <Pressable onPress={() => {
          cancelPreview();
          router.replace('/schedule' as Href);
        }} style={styles.close}><Text style={styles.closeText}>Cancel Workout and Return to Schedule</Text></Pressable>
      ) : (
        <Pressable onPress={() => router.replace('/schedule' as Href)} style={styles.close}><Text style={styles.closeText}>Return to Schedule</Text></Pressable>
      )}
    </ScrollView>
  );
}

function Back({ href }: { href: Href }) {
  return <Pressable onPress={() => router.replace(href)} style={styles.back}><Text style={styles.backText}>Back to Workout</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' }, content: { padding: 22, paddingBottom: 48 },
  title: { color: '#17212b', fontSize: 28, fontWeight: '800', marginBottom: 16 },
  meta: { color: '#596570', marginTop: 6, textTransform: 'capitalize' }, heading: { color: '#17212b', fontSize: 20, fontWeight: '800', marginBottom: 9, marginTop: 24 },
  body: { color: '#596570', lineHeight: 22, textTransform: 'capitalize' }, instruction: { color: '#44515d', lineHeight: 23, marginBottom: 10 },
  back: { alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12, marginTop: 24, padding: 14 }, backText: { color: '#fff', fontWeight: '800' },
  close: { alignItems: 'center', marginTop: 10, padding: 13 }, closeText: { color: '#b42318', fontWeight: '700' },
  empty: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 22 },
});
