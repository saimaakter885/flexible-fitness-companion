import { router, type Href, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { WorkoutDetails } from '@/components/workout/workout-details';
import { useWorkout } from '@/context/workout-context';
import { formatTime } from '@/utils/schedule';

export default function AcceptedWorkoutDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { acceptedWorkouts } = useWorkout();
  const accepted = acceptedWorkouts.find((item) => item.id === id);
  if (!accepted) {
    return <View style={styles.empty}><Text style={styles.title}>Workout not found</Text><BackButton /></View>;
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.scheduleText}>{accepted.day} · {formatTime(accepted.startTime)} – {formatTime(accepted.endTime)}</Text>
      <WorkoutDetails workout={accepted.workout} onExercisePress={(exerciseId) => router.push({
        pathname: '/workout/exercise/[id]',
        params: { id: String(exerciseId), workoutId: accepted.id, source: 'accepted' },
      })} />
      <BackButton />
    </ScrollView>
  );
}

function BackButton() {
  return <Pressable onPress={() => router.replace('/schedule' as Href)} style={styles.backButton}><Text style={styles.backText}>Back to Schedule</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' }, content: { padding: 20, paddingBottom: 48 },
  scheduleText: { color: '#2563a6', fontSize: 15, fontWeight: '800', marginBottom: 14 },
  backButton: { alignItems: 'center', borderColor: '#2563a6', borderRadius: 12, borderWidth: 1, marginTop: 24, padding: 14 },
  backText: { color: '#2563a6', fontWeight: '800' }, empty: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 20 }, title: { fontSize: 22, fontWeight: '800' },
});
