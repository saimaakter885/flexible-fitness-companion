import { router, type Href, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { WorkoutDetails } from '@/components/workout/workout-details';
import { useWorkout } from '@/context/workout-context';
import { useSchedule } from '@/context/schedule-context';
import { findNextAvailableSlot } from '@/utils/workout-scheduling';
import { formatTime } from '@/utils/schedule';
import type { WorkoutStatus } from '@/types/workout';

export default function AcceptedWorkoutDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { acceptedWorkouts, changeWorkoutStatus, rescheduleMissedWorkout} = useWorkout();
  const { activities } = useSchedule();
  const [isUpdating, setIsUpdating] = useState(false);
  const accepted = acceptedWorkouts.find((item) => item.id === id);
  const alreadyRescheduled = acceptedWorkouts.some(
    (item) => item.rescheduledFrom === id
  );
  async function handleStatusChange(status: WorkoutStatus) {
    if (!accepted || isUpdating) return;
    setIsUpdating(true);

    try {
      await changeWorkoutStatus(accepted.id, status);
    } catch (error) {
      console.error('Failed to update workout:', error);

      if (Platform.OS === 'web') {
        window.alert('Could not update workout. Please try again.');
      } else {
        Alert.alert('Error', 'Could not update workout. Please try again.');
      }
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleReschedule() {
    if (!accepted || isUpdating || alreadyRescheduled) return;
    const [startHour, startMinute] = accepted.startTime.split(':').map(Number);
    const [endHour, endMinute] = accepted.endTime.split(':').map(Number);
    const duration = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
    const slot = findNextAvailableSlot(duration, activities, acceptedWorkouts);

    if (!slot) {
      const message = 'No available time found within the next seven days.';
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('No Available Time', message);
      }
      return;
    }
    const message = `Reschedule to ${slot.day}, ${slot.scheduledDate}, from ${formatTime(slot.startTime)} to ${formatTime(slot.endTime)}?`;

    async function confirmReschedule() {
      if (!accepted) return;
      setIsUpdating(true);

      try {
        const saved = await rescheduleMissedWorkout(accepted.id, slot!);
        router.replace({
          pathname: '/workout/details/[id]',
          params: { id: saved.id },
        });
      } catch (error) {
        const message = error instanceof Error
          ? error.message
          : 'Could not reschedule workout.';

        if (Platform.OS === 'web') {
          window.alert(message);
        } else {
          Alert.alert('Error', message);
        }
      } finally {
        setIsUpdating(false);
      }
    }

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        await confirmReschedule();
      }
    } else {
      Alert.alert('Reschedule Workout', message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: confirmReschedule },
      ]);
    }
  }
  if (!accepted) {
    return <View style={styles.empty}><Text style={styles.title}>Workout not found</Text><BackButton /></View>;
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.scheduleText}>
        {accepted.day}
        {accepted.scheduledDate ? `, ${accepted.scheduledDate}` : ''}
        {' · '}
        {formatTime(accepted.startTime)} – {formatTime(accepted.endTime)}
      </Text>
      <Text style={styles.statusText}>
        Status: {accepted.status}
      </Text>
      <WorkoutDetails workout={accepted.workout} onExercisePress={(exerciseId) => router.push({
        pathname: '/workout/exercise/[id]',
        params: { id: String(exerciseId), workoutId: accepted.id, source: 'accepted' },
      })} />
      {accepted.status === 'scheduled' && (
        <View style={styles.actions}>
          <Pressable
            disabled={isUpdating}
            onPress={() => handleStatusChange('completed')}
            style={styles.completeButton}
          >
            <Text style={styles.actionText}>Mark as Completed</Text>
          </Pressable>

          <Pressable
            disabled={isUpdating}
            onPress={() => handleStatusChange('missed')}
            style={styles.missedButton}
          >
            <Text style={styles.actionText}>Mark as Missed</Text>
          </Pressable>
        </View>
      )}
      {accepted.status === 'missed' && !alreadyRescheduled && (
        <View style={styles.actions}>
          <Pressable
            disabled={isUpdating}
            onPress={handleReschedule}
            style={styles.rescheduleButton}
          >
            <Text style={styles.actionText}>
              {isUpdating ? 'Rescheduling...' : 'Reschedule Workout'}
            </Text>
          </Pressable>
        </View>
      )}

      {accepted.status === 'missed' && alreadyRescheduled && (
        <Text style={styles.rescheduledText}>
          This workout has already been rescheduled.
        </Text>
      )}
      <BackButton />
    </ScrollView>
  );
}

function BackButton() {
  return <Pressable onPress={() => router.replace('/schedule' as Href)} style={styles.backButton}><Text style={styles.backText}>Back to Schedule</Text></Pressable>;
}

const styles = StyleSheet.create({
  statusText: { color: '#28343f', fontSize: 16, fontWeight: '800', textTransform: 'capitalize', marginBottom: 16 },
  actions: { gap: 12, marginTop: 24 },
  completeButton: { backgroundColor: '#21834b', borderRadius: 12, padding: 14, alignItems: 'center' },
  missedButton: { backgroundColor: '#bd3b3b', borderRadius: 12, padding: 14, alignItems: 'center' },
  rescheduleButton: { backgroundColor: '#2563a6', borderRadius: 12, padding: 14, alignItems: 'center' },
  rescheduledText: { color: '#21834b', fontSize: 15, fontWeight: '700', marginTop: 24 },
  actionText: { color: '#fff', fontWeight: '800' },
  screen: { flex: 1, backgroundColor: '#f5f7fb' }, content: { padding: 20, paddingBottom: 48 },
  scheduleText: { color: '#2563a6', fontSize: 15, fontWeight: '800', marginBottom: 14 },
  backButton: { alignItems: 'center', borderColor: '#2563a6', borderRadius: 12, borderWidth: 1, marginTop: 24, padding: 14 },
  backText: { color: '#2563a6', fontWeight: '800' }, empty: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 20 }, title: { fontSize: 22, fontWeight: '800' },
});
