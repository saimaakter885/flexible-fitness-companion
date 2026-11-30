import { router, type Href, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text,
  TextInput, View,
} from 'react-native';

import { useAuth } from '@/context/auth-context';
import {
  createExercise, getAdminExercise, type ExerciseInput, updateExercise,
} from '@/services/api';

interface ExerciseFormState {
  category: string;
  equipment: string;
  estimatedDuration: string;
  exerciseId: string;
  fitnessGoals: string;
  force: string;
  images: string;
  instructions: string;
  level: string;
  locations: string;
  mechanic: string;
  name: string;
  primaryMuscles: string;
  requiredItems: string;
  secondaryMuscles: string;
}

const EMPTY_FORM: ExerciseFormState = {
  category: '', equipment: '', estimatedDuration: '', exerciseId: '', fitnessGoals: '', force: '',
  images: '', instructions: '', level: '', locations: '', mechanic: '', name: '', primaryMuscles: '',
  requiredItems: '', secondaryMuscles: '',
};

function commaList(value: string) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function lineList(value: string) {
  return value.split('\n').map((item) => item.trim()).filter(Boolean);
}

function nullable(value: string) {
  return value.trim() || null;
}

export default function ManageExerciseScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId?: string }>();
  const { adminError, isAdmin, isAdminLoading } = useAuth();
  const [form, setForm] = useState<ExerciseFormState>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(Boolean(exerciseId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const isEditing = Boolean(exerciseId);

  useEffect(() => {
    let active = true;
    if (!exerciseId || !isAdmin) {
      setIsLoading(false);
      return () => { active = false; };
    }

    setIsLoading(true);
    getAdminExercise(exerciseId)
      .then((exercise) => {
        if (!active) return;
        setForm({
          category: exercise.category,
          equipment: exercise.equipment ?? '',
          estimatedDuration: String(exercise.estimated_duration),
          exerciseId: exercise.exercise_id,
          fitnessGoals: exercise.fitness_goals.join(', '),
          force: exercise.force ?? '',
          images: exercise.images.join(', '),
          instructions: exercise.instructions.join('\n'),
          level: exercise.level,
          locations: exercise.locations.join(', '),
          mechanic: exercise.mechanic ?? '',
          name: exercise.name,
          primaryMuscles: exercise.primary_muscles.join(', '),
          requiredItems: exercise.required_items.join(', '),
          secondaryMuscles: exercise.secondary_muscles.join(', '),
        });
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load exercise.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [exerciseId, isAdmin]);

  function updateField(field: keyof ExerciseFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  }

  async function saveExercise() {
    if (isSaving) return;
    const duration = Number(form.estimatedDuration);
    if (!form.exerciseId.trim() || !form.name.trim() || !form.level.trim() || !form.category.trim()) {
      setError('Exercise ID, name, level, and category are required.');
      return;
    }
    if (!Number.isInteger(duration) || duration <= 0) {
      setError('Estimated duration must be a positive whole number.');
      return;
    }

    const input: ExerciseInput = {
      exercise_id: form.exerciseId.trim(),
      name: form.name.trim(),
      level: form.level.trim(),
      category: form.category.trim(),
      equipment: nullable(form.equipment),
      force: nullable(form.force),
      mechanic: nullable(form.mechanic),
      primary_muscles: commaList(form.primaryMuscles),
      secondary_muscles: commaList(form.secondaryMuscles),
      instructions: lineList(form.instructions),
      images: commaList(form.images),
      required_items: commaList(form.requiredItems),
      locations: commaList(form.locations),
      fitness_goals: commaList(form.fitnessGoals),
      estimated_duration: duration,
    };

    setIsSaving(true);
    setError('');
    try {
      if (exerciseId) await updateExercise(exerciseId, input);
      else await createExercise(input);
      router.replace(`/explore?refresh=${Date.now()}` as Href);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save exercise.');
    } finally {
      setIsSaving(false);
    }
  }

  if (isAdminLoading || isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" /><Text>Loading…</Text></View>;
  }
  if (!isAdmin) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{adminError || 'Administrator access is required.'}</Text>
        <Pressable onPress={() => router.back()} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isEditing ? 'Edit Exercise' : 'Add Exercise'}</Text>
        <Text style={styles.subtitle}>Changes update the shared Exercise Library.</Text>

        <Field label="Exercise ID *" value={form.exerciseId} onChangeText={(value) => updateField('exerciseId', value)} />
        <Field label="Name *" value={form.name} onChangeText={(value) => updateField('name', value)} />
        <Field label="Level *" value={form.level} onChangeText={(value) => updateField('level', value)} placeholder="beginner, intermediate, or expert" />
        <Field label="Category *" value={form.category} onChangeText={(value) => updateField('category', value)} />
        <Field label="Estimated duration (minutes) *" value={form.estimatedDuration} onChangeText={(value) => updateField('estimatedDuration', value)} keyboardType="number-pad" />
        <Field label="Equipment" value={form.equipment} onChangeText={(value) => updateField('equipment', value)} />
        <Field label="Force" value={form.force} onChangeText={(value) => updateField('force', value)} />
        <Field label="Mechanic" value={form.mechanic} onChangeText={(value) => updateField('mechanic', value)} />
        <Field label="Primary muscles (comma-separated)" value={form.primaryMuscles} onChangeText={(value) => updateField('primaryMuscles', value)} />
        <Field label="Secondary muscles (comma-separated)" value={form.secondaryMuscles} onChangeText={(value) => updateField('secondaryMuscles', value)} />
        <Field label="Required items (comma-separated)" value={form.requiredItems} onChangeText={(value) => updateField('requiredItems', value)} />
        <Field label="Locations (comma-separated)" value={form.locations} onChangeText={(value) => updateField('locations', value)} />
        <Field label="Fitness goals (comma-separated)" value={form.fitnessGoals} onChangeText={(value) => updateField('fitnessGoals', value)} />
        <Field label="Image paths (comma-separated)" value={form.images} onChangeText={(value) => updateField('images', value)} />
        <Field label="Instructions (one step per line)" value={form.instructions} onChangeText={(value) => updateField('instructions', value)} multiline />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={isSaving} onPress={saveExercise} style={[styles.primaryButton, isSaving && styles.disabled]}>
          <Text style={styles.primaryText}>{isSaving ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Exercise'}</Text>
        </Pressable>
        <Pressable disabled={isSaving} onPress={() => router.back()} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface FieldProps {
  keyboardType?: 'default' | 'number-pad';
  label: string;
  multiline?: boolean;
  onChangeText: (value: string) => void;
  placeholder?: string;
  value: string;
}

function Field({ keyboardType = 'default', label, multiline = false, onChangeText, placeholder, value }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        style={[styles.input, multiline && styles.multiline]}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' },
  content: { alignSelf: 'center', maxWidth: 680, padding: 20, paddingBottom: 48, width: '100%' },
  center: { alignItems: 'center', flex: 1, gap: 12, justifyContent: 'center', padding: 24 },
  title: { color: '#17212b', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#66727d', marginBottom: 22, marginTop: 6 },
  field: { marginBottom: 15 },
  label: { color: '#28343f', fontSize: 14, fontWeight: '700', marginBottom: 7 },
  input: { backgroundColor: '#fff', borderColor: '#d7dde3', borderRadius: 10, borderWidth: 1, color: '#17212b', fontSize: 16, paddingHorizontal: 14, paddingVertical: 12 },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  error: { color: '#b42318', lineHeight: 20, marginBottom: 12, textAlign: 'center' },
  primaryButton: { alignItems: 'center', backgroundColor: '#2563a6', borderRadius: 12, marginTop: 8, padding: 15 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  secondaryButton: { alignItems: 'center', borderColor: '#2563a6', borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  secondaryText: { color: '#2563a6', fontWeight: '800' },
  disabled: { opacity: 0.55 },
});
