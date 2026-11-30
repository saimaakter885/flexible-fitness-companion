import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSchedule } from '@/context/schedule-context';
import { useWorkout } from '@/context/workout-context';
import { WEEKDAYS } from '@/types/schedule';
import { formatTime, sortActivitiesByStartTime } from '@/utils/schedule';

export function ScheduleScreen() {
  const { activities, deleteActivity, selectedDay, setSelectedDay } = useSchedule();
  const { acceptedWorkouts, deleteAcceptedWorkout, preview, setGenerationDay } = useWorkout();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingWorkoutDeleteId, setPendingWorkoutDeleteId] = useState<string | null>(null);
  const selectedActivities = sortActivitiesByStartTime(
    activities.filter((activity) => activity.weekdays.includes(selectedDay)),
  );
  const selectedWorkouts = acceptedWorkouts.filter((workout) => workout.day === selectedDay);
  const scheduleItems = [
    ...selectedActivities.map((activity) => ({
      type: 'activity' as const,
      startTime: activity.startTime,
      activity,
    })),
    ...selectedWorkouts.map((workout) => ({
      type: 'workout' as const,
      startTime: workout.startTime,
      workout,
    })),
  ].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const previewForDay = preview?.slot.day === selectedDay ? preview : null;
  const selectedItemCount = selectedActivities.length + selectedWorkouts.length;
  const scheduleIsEmpty = activities.length === 0 && acceptedWorkouts.length === 0;

  async function removeWorkout(id: string) {
    try {
      await deleteAcceptedWorkout(id);
      return true;
    } catch (error) {
      console.error('Failed to delete workout:', error);
      if (Platform.OS === 'web') {
        window.alert('Could not delete workout. Please try again.');
      } else {
        Alert.alert('Error', 'Could not delete workout. Please try again.');
      }
      return false;
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <View style={styles.headingGroup}>
        <Text style={styles.eyebrow}>WEEKLY ROUTINE</Text>
        <Text style={styles.heading}>My Schedule</Text>
        <Text style={styles.subheading}>Plan commitments so we can spot your open time.</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dayPicker}>
        {WEEKDAYS.map((day) => {
          const selected = day === selectedDay;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={day}
              onPress={() => setSelectedDay(day)}
              style={[styles.dayButton, selected && styles.dayButtonSelected]}>
              <Text style={[styles.dayShort, selected && styles.dayTextSelected]}>
                {day.slice(0, 3)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>{selectedDay}</Text>
          <Text style={styles.activityCount}>
            {selectedItemCount} {selectedItemCount === 1 ? 'activity' : 'activities'}
          </Text>
        </View>
        {!scheduleIsEmpty ? (
          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push('/activity/new' as Href)}>
            <Text style={styles.secondaryButtonText}>Add Activity</Text>
          </Pressable>
        ) : null}
      </View>

      {scheduleIsEmpty ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Your schedule is empty</Text>
          <Text style={styles.emptyBody}>
            Add your classes, work shifts, or other commitments so we can find time for a workout.
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push('/activity/new' as Href)}>
            <Text style={styles.primaryButtonText}>Build My Schedule</Text>
          </Pressable>
        </View>
      ) : selectedItemCount === 0 ? (
        <View style={styles.dayEmptyCard}>
          <Text style={styles.dayEmptyText}>No activities scheduled for {selectedDay}.</Text>
        </View>
      ) : (
        <View style={styles.activityList}>
          {selectedActivities.map((activity) => (
            <View key={activity.id} style={styles.activityCard}>
              <View style={styles.timeRail} />
              <View style={styles.activityDetails}>
                <Text style={styles.activityName}>{activity.name}</Text>
                <Text style={styles.activityTime}>
                  {formatTime(activity.startTime)} – {formatTime(activity.endTime)}
                </Text>
                {pendingDeleteId === activity.id ? (
                  <View style={styles.confirmation}>
                    <Text style={styles.confirmationText}>Delete this activity?</Text>
                    <View style={styles.actionRow}>
                      <Pressable
                        style={styles.cancelButton}
                        onPress={() => setPendingDeleteId(null)}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        style={styles.deleteConfirmButton}
                        onPress={async () => {
                          try {
                            await deleteActivity(activity.id);
                            setPendingDeleteId(null);
                          } catch (error) {
                            console.error('Failed to delete activity:', error);
                            if (Platform.OS === 'web') {
                              window.alert('Could not delete activity. Please try again.');
                            } else {
                              Alert.alert('Error', 'Could not delete activity. Please try again.');
                            }
                          }
                        }}>
                        <Text style={styles.deleteConfirmText}>Delete</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.actionRow}>
                    <Pressable
                      style={styles.editButton}
                      onPress={() =>
                        router.push(`/activity/new?id=${encodeURIComponent(activity.id)}` as Href)
                      }>
                      <Text style={styles.editButtonText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      style={styles.deleteButton}
                      onPress={() => setPendingDeleteId(activity.id)}>
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          ))}
          {selectedWorkouts.map((accepted) => (
            <View key={accepted.id} style={styles.activityCard}>
              <Pressable
                accessibilityLabel={`View details for ${accepted.workout.name}`}
                accessibilityRole="button"
                disabled={pendingWorkoutDeleteId === accepted.id}
                onPress={() => router.push(`/workout/details/${accepted.id}` as Href)}
                style={styles.workoutCardPressTarget}
              />
              <View pointerEvents="none" style={[
                styles.timeRail,
                styles.workoutRail,
                accepted.status === 'scheduled' && styles.scheduledRail,
                accepted.status === 'missed' && styles.missedRail,
              ]} />
              <View pointerEvents="box-none" style={styles.activityDetails}>
                <View pointerEvents="none">
                  <Text style={[
                    styles.acceptedLabel,
                    accepted.status === 'scheduled' && styles.scheduledStatus,
                    accepted.status === 'completed' && styles.completedStatus,
                    accepted.status === 'missed' && styles.missedStatus,
                  ]}>
                    WORKOUT · {accepted.status.toUpperCase()}
                  </Text>
                  <Text style={styles.activityName}>{accepted.workout.name}</Text>
                  <Text style={styles.activityTime}>
                    {accepted.scheduledDate ? `${accepted.scheduledDate} · ` : ''}
                    {formatTime(accepted.startTime)} – {formatTime(accepted.endTime)}
                  </Text>
                </View>
                {pendingWorkoutDeleteId === accepted.id ? (
                  <View style={styles.confirmation}>
                    <Text style={styles.confirmationText}>
                      Delete this workout?
                    </Text>
                    <View style={styles.actionRow}>
                      <Pressable
                        style={styles.cancelButton}
                        onPress={() => setPendingWorkoutDeleteId(null)}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        style={styles.deleteConfirmButton}
                        onPress={async () => {
                          if (await removeWorkout(accepted.id)) {
                            setPendingWorkoutDeleteId(null);
                          }
                        }}>
                        <Text style={styles.deleteConfirmText}>Delete</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View pointerEvents="box-none" style={styles.workoutActionRow}>
                    {(accepted.status === 'scheduled' || accepted.status === 'completed' || accepted.status === 'missed') ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setPendingWorkoutDeleteId(accepted.id)}
                        style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push(`/workout/details/${accepted.id}` as Href)}>
                      <Text style={styles.viewDetails}>View workout details →</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      )}

      {previewForDay ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/workout/preview' as Href)}
          style={styles.previewCard}>
          <Text style={styles.previewLabel}>TEMPORARY WORKOUT PREVIEW</Text>
          <Text style={styles.previewTitle}>{previewForDay.workout.name}</Text>
          <Text style={styles.previewTime}>
            {formatTime(previewForDay.slot.startTime)} – {formatTime(previewForDay.slot.endTime)} · {previewForDay.workout.estimatedDuration} estimated min
          </Text>
          {previewForDay.notice ? <Text style={styles.previewNotice}>{previewForDay.notice}</Text> : null}
          <Text style={styles.previewAction}>Review, keep, or regenerate →</Text>
        </Pressable>
      ) : null}

      <View style={styles.workoutCard}>
        <Text style={styles.workoutTitle}>Ready to use your free time?</Text>
        <Text style={styles.workoutBody}>
          Build a personalized workout from the exercise library and fit it into an open time.
        </Text>
        <Pressable onPress={() => {
          setGenerationDay(selectedDay);
          router.push('/workout/preferences' as Href);
        }} style={styles.generateButton}>
          <Text style={styles.generateButtonText}>Generate Workout for {selectedDay}</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/explore' as Href)} style={styles.libraryButton}>
          <Text style={styles.libraryButtonText}>Browse Exercise Library</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' },
  content: { padding: 20, paddingBottom: 48 },
  headingGroup: { marginBottom: 22 },
  eyebrow: { color: '#2563a6', fontSize: 12, fontWeight: '800', letterSpacing: 1.4 },
  heading: { color: '#17212b', fontSize: 32, fontWeight: '800', marginTop: 5 },
  subheading: { color: '#66727d', fontSize: 15, lineHeight: 22, marginTop: 6 },
  dayPicker: { gap: 8, paddingBottom: 22 },
  dayButton: {
    alignItems: 'center', backgroundColor: '#e7ebf0', borderRadius: 18, minWidth: 52,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  dayButtonSelected: { backgroundColor: '#2563a6' },
  dayShort: { color: '#44515d', fontSize: 14, fontWeight: '700' },
  dayTextSelected: { color: '#fff' },
  sectionHeader: {
    alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14,
  },
  sectionTitle: { color: '#17212b', fontSize: 22, fontWeight: '800' },
  activityCount: { color: '#76818b', fontSize: 13, marginTop: 2 },
  secondaryButton: {
    borderColor: '#2563a6', borderRadius: 10, borderWidth: 1, paddingHorizontal: 14,
    paddingVertical: 9,
  },
  secondaryButtonText: { color: '#2563a6', fontSize: 14, fontWeight: '700' },
  emptyCard: {
    alignItems: 'center', backgroundColor: '#fff', borderRadius: 18, padding: 26,
    shadowColor: '#17212b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06,
    shadowRadius: 14,
  },
  emptyTitle: { color: '#17212b', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  emptyBody: { color: '#66727d', lineHeight: 22, marginTop: 8, textAlign: 'center' },
  primaryButton: {
    alignItems: 'center', alignSelf: 'stretch', backgroundColor: '#2563a6', borderRadius: 12,
    marginTop: 22, padding: 15,
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  dayEmptyCard: { backgroundColor: '#fff', borderRadius: 14, padding: 22 },
  dayEmptyText: { color: '#66727d', fontSize: 15, textAlign: 'center' },
  activityList: { gap: 10 },
  activityCard: {
    backgroundColor: '#fff', borderRadius: 14, flexDirection: 'row', minHeight: 76, overflow: 'hidden',
  },
  workoutCardPressTarget: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  timeRail: { backgroundColor: '#4f8bc9', width: 5 },
  activityDetails: { flex: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  activityName: { color: '#17212b', fontSize: 17, fontWeight: '700' },
  activityTime: { color: '#66727d', fontSize: 14, marginTop: 5 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  editButton: {
    borderColor: '#2563a6', borderRadius: 8, borderWidth: 1, paddingHorizontal: 14,
    paddingVertical: 8,
  },
  editButtonText: { color: '#2563a6', fontSize: 13, fontWeight: '700' },
  deleteButton: {
    borderColor: '#b42318', borderRadius: 8, borderWidth: 1, paddingHorizontal: 14,
    paddingVertical: 8,
  },
  deleteButtonText: { color: '#b42318', fontSize: 13, fontWeight: '700' },
  confirmation: { marginTop: 12 },
  confirmationText: { color: '#7a271a', fontSize: 14, fontWeight: '700' },
  cancelButton: {
    backgroundColor: '#e7ebf0', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8,
  },
  cancelButtonText: { color: '#44515d', fontSize: 13, fontWeight: '700' },
  deleteConfirmButton: {
    backgroundColor: '#b42318', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8,
  },
  deleteConfirmText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  workoutRail: { backgroundColor: '#2e7d32' },
  acceptedLabel: { color: '#2e7d32', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  scheduledStatus: { color: '#2563a6' },
  completedStatus: { color: '#21834b' },
  missedStatus: { color: '#bd3b3b' },
  scheduledRail: { backgroundColor: '#2563a6' },
  missedRail: { backgroundColor: '#bd3b3b' },
  workoutActionRow: { alignItems: 'center', flexDirection: 'row', gap: 10, marginTop: 12 },
  viewDetails: { color: '#2563a6', fontSize: 13, fontWeight: '700' },
  previewCard: {
    backgroundColor: '#fff7e6', borderColor: '#f2b84b', borderRadius: 14, borderStyle: 'dashed',
    borderWidth: 2, marginTop: 14, padding: 17,
  },
  previewLabel: { color: '#9a6700', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  previewTitle: { color: '#17212b', fontSize: 17, fontWeight: '800', marginTop: 6 },
  previewTime: { color: '#66727d', marginTop: 5 },
  previewNotice: { color: '#805500', fontSize: 13, lineHeight: 19, marginTop: 8 },
  previewAction: { color: '#9a6700', fontSize: 13, fontWeight: '800', marginTop: 11 },
  workoutCard: { backgroundColor: '#e9f1fa', borderRadius: 18, marginTop: 24, padding: 20 },
  workoutTitle: { color: '#17212b', fontSize: 18, fontWeight: '800' },
  workoutBody: { color: '#66727d', lineHeight: 20, marginTop: 6 },
  generateButton: {
    alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12, marginTop: 16, padding: 14,
  },
  generateButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  libraryButton: { alignItems: 'center', borderColor: '#2563a6', borderRadius: 12, borderWidth: 1, marginTop: 10, padding: 13 },
  libraryButtonText: { color: '#2563a6', fontSize: 14, fontWeight: '800' },
});
