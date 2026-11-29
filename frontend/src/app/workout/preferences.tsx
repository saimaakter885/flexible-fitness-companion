import { router, Stack, type Href } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSchedule } from '@/context/schedule-context';
import { useWorkout } from '@/context/workout-context';
import type {
  EquipmentPreference,
  ExperienceLevel,
  FitnessGoal,
  MuscleFocus,
  PreferredTimePeriod,
  WorkoutDuration,
  WorkoutLocation,
  WorkoutPreferences,
} from '@/types/workout';

interface Option<T extends string | number> {
  label: string;
  value: T;
}

const DURATIONS: Option<WorkoutDuration>[] = [30, 45, 60].map((duration) => ({
  label: `${duration} minutes`, value: duration as WorkoutDuration,
}));
const TIME_PREFERENCES: Option<PreferredTimePeriod>[] = [
  { label: 'Morning · 6 AM–12 PM', value: 'morning' },
  { label: 'Afternoon · 12–5 PM', value: 'afternoon' },
  { label: 'Evening · 5–10 PM', value: 'evening' },
  { label: 'Any time · 6 AM–10 PM', value: 'any' },
];
const GOALS: Option<FitnessGoal>[] = [
  { label: 'Build muscle', value: 'build_muscle' },
  { label: 'Build strength', value: 'improve_strength' },
  { label: 'Improve endurance', value: 'improve_endurance' },
  { label: 'Lose fat', value: 'lose_weight' },
  { label: 'General fitness', value: 'general_fitness' },
];
const LEVELS: Option<ExperienceLevel>[] = [
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'expert' },
];

const LOCATIONS: Option<WorkoutLocation>[] = [
  { label: 'Any location', value: 'any' },
  { label: 'Home', value: 'home' },
  { label: 'Gym', value: 'gym' },
  { label: 'Campus', value: 'campus' },
  { label: 'Outdoors', value: 'outdoors' },
];

const EQUIPMENT: Option<EquipmentPreference>[] = [
  { label: 'Full gym', value: 'full_gym' },
  { label: 'Dumbbells', value: 'dumbbell' },
  { label: 'Bodyweight only', value: 'body_only' },
  { label: 'Bands', value: 'bands' },
  { label: 'Barbell', value: 'barbell' },
  { label: 'Cable', value: 'cable' },
  { label: 'E-Z curl bar', value: 'e-z curl bar' },
  { label: 'Exercise ball', value: 'exercise ball' },
  { label: 'Foam roll', value: 'foam roll' },
  { label: 'Kettlebells', value: 'kettlebells' },
  { label: 'Machines', value: 'machine' },
  { label: 'Medicine ball', value: 'medicine ball' },
  { label: 'Other', value: 'other' },
];
const FOCUSES: Option<MuscleFocus>[] = [
  { label: 'Full body', value: 'full_body' },
  { label: 'Upper body', value: 'upper_body' },
  { label: 'Lower body', value: 'lower_body' },
  { label: 'Push', value: 'push' },
  { label: 'Pull', value: 'pull' },
  { label: 'Legs', value: 'legs' },
  { label: 'Abs', value: 'abdominals' },
  { label: 'Abductors', value: 'abductors' },
  { label: 'Adductors', value: 'adductors' },
  { label: 'Back', value: 'back' },
  { label: 'Biceps', value: 'biceps' },
  { label: 'Calves', value: 'calves' },
  { label: 'Chest', value: 'chest' },
  { label: 'Forearms', value: 'forearms' },
  { label: 'Glutes', value: 'glutes' },
  { label: 'Hamstrings', value: 'hamstrings' },
  { label: 'Lats', value: 'lats' },
  { label: 'Lower back', value: 'lower back' },
  { label: 'Middle back', value: 'middle back' },
  { label: 'Neck', value: 'neck' },
  { label: 'Quadriceps', value: 'quadriceps' },
  { label: 'Shoulders', value: 'shoulders' },
  { label: 'Traps', value: 'traps' },
  { label: 'Triceps', value: 'triceps' },
];

export default function WorkoutPreferencesScreen() {
  const { selectedDay } = useSchedule();
  const { generate, generationDay, isGenerating, preferences, setPreferences } = useWorkout();
  const [form, setForm] = useState<WorkoutPreferences>(preferences);
  const [error, setError] = useState('');
  const day = generationDay ?? selectedDay;

  async function handleGenerate() {
    setError('');
    setPreferences(form);
    const result = await generate(day, form);
    if (!result.success) {
      setError(result.message);
      return;
    }
    router.replace('/schedule' as Href);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `Workout for ${day}` }} />
      <Text style={styles.eyebrow}>GENERATING FOR</Text>
      <Text style={styles.heading}>{day}</Text>
      <Text style={styles.subheading}>Choose preferences and we’ll fit a workout into your earliest opening.</Text>

      <OptionGroup label="Workout duration" options={DURATIONS} value={form.duration}
        onChange={(duration) => setForm((current) => ({ ...current, duration }))} />
      <OptionGroup label="Preferred time" options={TIME_PREFERENCES} value={form.preferredTimePeriod}
        onChange={(preferredTimePeriod) => setForm((current) => ({ ...current, preferredTimePeriod }))} />
      <OptionGroup label="Fitness goal" options={GOALS} value={form.fitnessGoal}
        onChange={(fitnessGoal) => setForm((current) => ({ ...current, fitnessGoal }))} />
      <OptionGroup label="Experience level" options={LEVELS} value={form.experienceLevel}
        onChange={(experienceLevel) => setForm((current) => ({ ...current, experienceLevel }))} />
      <OptionGroup label="Workout location" options={LOCATIONS} value={form.location}
        onChange={(location) => setForm((current) => ({ ...current, location }))} />
      <OptionGroup label="Available equipment" options={EQUIPMENT} value={form.equipment}
        onChange={(equipment) => setForm((current) => ({ ...current, equipment }))} />
      <OptionGroup label="Muscle focus (optional)" options={FOCUSES} value={form.muscleFocus}
        onChange={(muscleFocus) => setForm((current) => ({ ...current, muscleFocus }))} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable disabled={isGenerating} onPress={handleGenerate}
        style={[styles.primaryButton, isGenerating && styles.disabled]}>
        {isGenerating ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Generate Workout</Text>}
      </Pressable>
      <Pressable onPress={() => router.replace('/schedule' as Href)} style={styles.backButton}>
        <Text style={styles.backText}>Back to Schedule</Text>
      </Pressable>
    </ScrollView>
  );
}

function OptionGroup<T extends string | number>({ label, onChange, options, value }: {
  label: string;
  onChange: (value: T) => void;
  options: Option<T>[];
  value: T;
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable accessibilityRole="radio" accessibilityState={{ selected }} key={String(option.value)}
              onPress={() => onChange(option.value)} style={[styles.option, selected && styles.optionSelected]}>
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' },
  content: { padding: 22, paddingBottom: 48 },
  eyebrow: { color: '#2563a6', fontSize: 12, fontWeight: '800', letterSpacing: 1.3 },
  heading: { color: '#17212b', fontSize: 30, fontWeight: '800', marginTop: 4 },
  subheading: { color: '#66727d', lineHeight: 21, marginBottom: 10, marginTop: 7 },
  group: { marginTop: 24 },
  label: { color: '#28343f', fontSize: 16, fontWeight: '800', marginBottom: 10 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  option: { backgroundColor: '#fff', borderColor: '#d3dae1', borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  optionSelected: { backgroundColor: '#2563a6', borderColor: '#2563a6' },
  optionText: { color: '#44515d', fontSize: 14, fontWeight: '700' },
  optionTextSelected: { color: '#fff' },
  error: { backgroundColor: '#fef3f2', borderRadius: 10, color: '#b42318', lineHeight: 20, marginTop: 24, padding: 13 },
  primaryButton: { alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12, marginTop: 28, minHeight: 52, justifyContent: 'center' },
  disabled: { opacity: 0.65 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  backButton: { alignItems: 'center', borderColor: '#2563a6', borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  backText: { color: '#2563a6', fontSize: 15, fontWeight: '800' },
});
