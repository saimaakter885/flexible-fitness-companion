import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSchedule } from '@/context/schedule-context';
import { WEEKDAYS } from '@/types/schedule';
import { formatTime, sortActivitiesByStartTime } from '@/utils/schedule';

export function ScheduleScreen() {
  const { activities, selectedDay, setSelectedDay } = useSchedule();
  const selectedActivities = sortActivitiesByStartTime(
    activities.filter((activity) => activity.weekdays.includes(selectedDay)),
  );
  const scheduleIsEmpty = activities.length === 0;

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
            {selectedActivities.length} {selectedActivities.length === 1 ? 'activity' : 'activities'}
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
      ) : selectedActivities.length === 0 ? (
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
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={styles.workoutCard}>
        <Text style={styles.workoutTitle}>Ready to use your free time?</Text>
        <Text style={styles.workoutBody}>
          Workout recommendations are not connected to the app yet.
        </Text>
        <Pressable accessibilityState={{ disabled: true }} disabled style={styles.disabledButton}>
          <Text style={styles.disabledButtonText}>Generate Workout for Today</Text>
        </Pressable>
        <Text style={styles.comingSoon}>Workout suggestions coming soon</Text>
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
  timeRail: { backgroundColor: '#4f8bc9', width: 5 },
  activityDetails: { justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  activityName: { color: '#17212b', fontSize: 17, fontWeight: '700' },
  activityTime: { color: '#66727d', fontSize: 14, marginTop: 5 },
  workoutCard: { backgroundColor: '#e9f1fa', borderRadius: 18, marginTop: 24, padding: 20 },
  workoutTitle: { color: '#17212b', fontSize: 18, fontWeight: '800' },
  workoutBody: { color: '#66727d', lineHeight: 20, marginTop: 6 },
  disabledButton: {
    alignItems: 'center', backgroundColor: '#afbac5', borderRadius: 12, marginTop: 16, padding: 14,
  },
  disabledButtonText: { color: '#f8fafc', fontSize: 15, fontWeight: '800' },
  comingSoon: { color: '#66727d', fontSize: 13, marginTop: 9, textAlign: 'center' },
});
