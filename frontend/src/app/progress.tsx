import { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { getWorkoutProgress, getFitnessGoals, updateFitnessGoals, type FitnessGoal } from '@/services/api';

interface Progress {
  completed_workouts: number;
  missed_workouts: number;
  scheduled_workouts: number;
  total_minutes: number;
  completion_rate: number;
  weekly_completed: number;
  weekly_minutes: number;
}

export default function ProgressScreen() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState('');
  const [goals, setGoals] = useState<FitnessGoal | null>(null);
  const [weeklyWorkouts, setWeeklyWorkouts] = useState('');
  const [weeklyMinutes, setWeeklyMinutes] = useState('');
  const [goalMessage, setGoalMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getWorkoutProgress()
        .then(setProgress)
        .catch(() => setError('Could not load progress.'));

    getFitnessGoals()
        .then((data) => {
        setGoals(data);
        setWeeklyWorkouts(String(data.weekly_workouts));
        setWeeklyMinutes(String(data.weekly_minutes));
        })
        .catch(() => setGoalMessage('Could not load fitness goals.'));
  }, []);

  async function saveGoals() {
    const workouts = Number(weeklyWorkouts);
    const minutes = Number(weeklyMinutes);
    if (!Number.isInteger(workouts) || !Number.isInteger(minutes) || workouts <= 0 || minutes <= 0) {
        setGoalMessage('Please enter valid fitness goals.');
        return;
    }
    setSaving(true);
    setGoalMessage('');

    try {
        const updatedGoals = await updateFitnessGoals({
        weekly_workouts: workouts,
        weekly_minutes: minutes,
        });

        setGoals(updatedGoals);
        setGoalMessage('Fitness goals saved successfully.');
    } catch {
        setGoalMessage('Could not save fitness goals.');
    } finally {
        setSaving(false);
    }
  }

  if (error) {
    return <Text style={styles.message}>{error}</Text>;
  }

  if (!progress) {
    return <Text style={styles.message}>Loading progress...</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Progress</Text>
      <Text style={styles.subtitle}>Track your workouts and fitness progress.</Text>
      <View style={styles.card}>
        <Text style={styles.goalTitle}>My Weekly Fitness Goals</Text>
        <Text style={styles.label}>Workouts per Week</Text>
        <TextInput style={styles.input} value={weeklyWorkouts} onChangeText={setWeeklyWorkouts} keyboardType="numeric" placeholder="Enter weekly workouts" />
        <Text style={styles.label}>Workout Minutes per Week</Text>
        <TextInput style={styles.input} value={weeklyMinutes} onChangeText={setWeeklyMinutes} keyboardType="numeric" placeholder="Enter weekly minutes" />
        <Pressable style={styles.saveButton} onPress={saveGoals} disabled={saving || !goals}>
            <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Goals'}</Text>
        </Pressable>
        {goalMessage ? <Text style={styles.goalMessage}>{goalMessage}</Text> : null}
      </View>
        {goals && (
        <View style={styles.card}>
            <Text style={styles.goalTitle}>This Week's Progress</Text>
            <Text style={styles.label}>Weekly Workout Goal</Text>
            <Text style={styles.goalCount}>{progress.weekly_completed} / {goals.weekly_workouts} workouts</Text>
            <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(progress.weekly_completed / goals.weekly_workouts * 100, 100)}%` }]} />
            </View>
            <Text style={styles.weeklyLabel}>Weekly Minutes Goal</Text>
            <Text style={styles.goalCount}>{progress.weekly_minutes} / {goals.weekly_minutes} minutes</Text>
            <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(progress.weekly_minutes / goals.weekly_minutes * 100, 100)}%` }]} />
            </View>
        </View>
        )}
        <View style={styles.card}>
        <Text style={styles.label}>Completed Workouts</Text>
        <Text style={[styles.value, { color: '#21834b' }]}>{progress.completed_workouts}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Missed Workouts</Text>
        <Text style={[styles.value, { color: '#bd3b3b' }]}>{progress.missed_workouts}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Scheduled Workouts</Text>
        <Text style={styles.value}>{progress.scheduled_workouts}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Total Workout Minutes</Text>
        <Text style={styles.value}>{progress.total_minutes}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Completion Rate</Text>
        <Text style={styles.value}>{progress.completion_rate}%</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress.completion_rate}%` }]} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f5f9', padding: 24 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#142333' },
  subtitle: { fontSize: 16, color: '#64748b', marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 16 },
  label: { fontSize: 16, fontWeight: '600', color: '#142333' },
  value: { fontSize: 32, fontWeight: 'bold', color: '#2563a6', marginTop: 8 },
  progressBar: { height: 12, backgroundColor: '#e5e7eb', borderRadius: 6, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: 12, backgroundColor: '#21834b', borderRadius: 6 },
  message: { padding: 24, fontSize: 16 },
  goalTitle: { fontSize: 22, fontWeight: 'bold', color: '#142333', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, fontSize: 16, marginTop: 8, marginBottom: 16 },
  saveButton: { backgroundColor: '#2563a6', padding: 14, borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  goalMessage: { fontSize: 14, color: '#64748b', marginTop: 12 },
  goalCount: { fontSize: 18, fontWeight: '600', color: '#2563a6', marginTop: 8 },
  weeklyLabel: { fontSize: 16, fontWeight: '600', color: '#142333', marginTop: 24 }, 
});