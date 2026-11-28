import { router, Stack, type Href, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { TimeInput } from '@/components/schedule/time-input';
import { useSchedule } from '@/context/schedule-context';
import { WEEKDAYS, type Weekday } from '@/types/schedule';
import { findScheduleConflicts, timeToMinutes } from '@/utils/schedule';
import { fromStoredTime, toStoredTime, type TimePeriod } from '@/utils/schedule-time';

function confirmScheduleConflict(message: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(message));
  }

  return new Promise((resolve) => {
    Alert.alert('Schedule Conflict', message, [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: () => resolve(false),
      },
      {
        text: 'Save Anyway',
        onPress: () => resolve(true),
      },
    ], { cancelable: false });
  });
}

type FormErrors = {
  name?: string;
  weekdays?: string;
  startTime?: string;
  endTime?: string;
};

export default function NewActivityScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { activities, addActivity, selectedDay, setSelectedDay, updateActivity } = useSchedule();
  const editingActivity = id ? activities.find((activity) => activity.id === id) : undefined;
  const initialStart = editingActivity ? fromStoredTime(editingActivity.startTime) : null;
  const initialEnd = editingActivity ? fromStoredTime(editingActivity.endTime) : null;
  const [name, setName] = useState(editingActivity?.name ?? '');
  const [weekdays, setWeekdays] = useState<Weekday[]>(editingActivity?.weekdays ?? [selectedDay]);
  const [startTime, setStartTime] = useState(initialStart?.value ?? '');
  const [startPeriod, setStartPeriod] = useState<TimePeriod>(initialStart?.period ?? 'AM');
  const [endTime, setEndTime] = useState(initialEnd?.value ?? '');
  const [endPeriod, setEndPeriod] = useState<TimePeriod>(initialEnd?.period ?? 'AM');
  const [errors, setErrors] = useState<FormErrors>({});
  const isEditing = Boolean(editingActivity);

  function toggleWeekday(day: Weekday) {
    setWeekdays((current) =>
      current.includes(day) ? current.filter((item) => item !== day) : [...current, day],
    );
    setErrors((current) => ({ ...current, weekdays: undefined }));
  }

  async function handleSave() {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const storedStart = toStoredTime(startTime, startPeriod);
    const storedEnd = toStoredTime(endTime, endPeriod);

    if (!trimmedName) nextErrors.name = 'Enter an activity name.';
    if (weekdays.length === 0) nextErrors.weekdays = 'Select at least one weekday.';
    if (!storedStart) nextErrors.startTime = 'Enter a valid time from 1:00 to 12:59.';
    if (!storedEnd) nextErrors.endTime = 'Enter a valid time from 1:00 to 12:59.';
    if (storedStart && storedEnd && timeToMinutes(storedEnd) <= timeToMinutes(storedStart)) {
      nextErrors.endTime =
        'End time must be later than start time on the same day. Overnight activities are not supported.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const conflicts = findScheduleConflicts(
  activities,
  weekdays,
  storedStart!,
  storedEnd!,
  editingActivity?.id
);

if (conflicts.length > 0) {
  const conflictNames = conflicts.map((activity) => activity.name).join(', ');

  const confirmed = await confirmScheduleConflict(
  `This activity overlaps with: ${conflictNames}\n\nDo you want to save anyway?`
);

  if (!confirmed) return;
}

    const activity = { name: trimmedName, weekdays, startTime: storedStart!, endTime: storedEnd! };
    try {
      if (editingActivity) {
        await updateActivity(editingActivity.id, activity);
      } else {
        await addActivity(activity);
      }

      if (!weekdays.includes(selectedDay)) setSelectedDay(weekdays[0]);
      router.replace('/schedule' as Href);
    } catch (error) {
      console.error('Failed to save activity:', error);
      if (Platform.OS === 'web') {
        window.alert('Could not save activity. Please try again.');
      } else {
        Alert.alert('Error', 'Could not save activity. Please try again.');
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: isEditing ? 'Edit Activity' : 'Add Activity' }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{isEditing ? 'Edit activity' : 'Add an activity'}</Text>
        <Text style={styles.subheading}>
          {isEditing
            ? 'Update this recurring commitment. Overlapping activities are allowed.'
            : 'Add recurring commitments. Overlapping activities are allowed.'}
        </Text>

        <FieldLabel>Activity name</FieldLabel>
        <TextInput
          autoFocus
          onChangeText={(value) => {
            setName(value);
            setErrors((current) => ({ ...current, name: undefined }));
          }}
          placeholder="e.g. Statistics class"
          placeholderTextColor="#87919a"
          style={[styles.input, errors.name && styles.inputError]}
          value={name}
        />
        {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

        <FieldLabel>Repeats on</FieldLabel>
        <View style={styles.weekdayGrid}>
          {WEEKDAYS.map((day) => {
            const selected = weekdays.includes(day);
            return (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                key={day}
                onPress={() => toggleWeekday(day)}
                style={[styles.weekdayButton, selected && styles.weekdayButtonSelected]}>
                <Text style={[styles.weekdayText, selected && styles.weekdayTextSelected]}>
                  {day.slice(0, 3)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {errors.weekdays ? <Text style={styles.errorText}>{errors.weekdays}</Text> : null}

        <TimeInput
          error={errors.startTime}
          label="Start time"
          onChangePeriod={(period) => {
            setStartPeriod(period);
            setErrors((current) => ({ ...current, startTime: undefined, endTime: undefined }));
          }}
          onChangeValue={(value) => {
            setStartTime(value);
            setErrors((current) => ({ ...current, startTime: undefined, endTime: undefined }));
          }}
          period={startPeriod}
          value={startTime}
        />
        <TimeInput
          error={errors.endTime}
          label="End time"
          onChangePeriod={(period) => {
            setEndPeriod(period);
            setErrors((current) => ({ ...current, endTime: undefined }));
          }}
          onChangeValue={(value) => {
            setEndTime(value);
            setErrors((current) => ({ ...current, endTime: undefined }));
          }}
          period={endPeriod}
          value={endTime}
        />

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Update Activity' : 'Save Activity'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.label}>{children}</Text>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' },
  content: { padding: 22, paddingBottom: 44 },
  heading: { color: '#17212b', fontSize: 28, fontWeight: '800' },
  subheading: { color: '#66727d', lineHeight: 21, marginBottom: 26, marginTop: 6 },
  label: { color: '#28343f', fontSize: 15, fontWeight: '700', marginBottom: 8, marginTop: 18 },
  input: {
    backgroundColor: '#fff', borderColor: '#d3dae1', borderRadius: 12, borderWidth: 1,
    color: '#17212b', fontSize: 16, paddingHorizontal: 15, paddingVertical: 14,
  },
  inputError: { borderColor: '#c83c3c' },
  errorText: { color: '#b42318', fontSize: 13, marginTop: 6 },
  weekdayGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  weekdayButton: {
    alignItems: 'center', backgroundColor: '#e7ebf0', borderRadius: 18, minWidth: 54,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  weekdayButtonSelected: { backgroundColor: '#2563a6' },
  weekdayText: { color: '#44515d', fontWeight: '700' },
  weekdayTextSelected: { color: '#fff' },
  saveButton: {
    alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12, marginTop: 30, padding: 16,
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
