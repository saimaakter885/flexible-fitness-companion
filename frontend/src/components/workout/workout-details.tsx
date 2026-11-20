import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { GeneratedWorkout } from '@/types/workout';

interface WorkoutDetailsProps {
  onExercisePress: (exerciseId: number) => void;
  workout: GeneratedWorkout;
}

function label(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function WorkoutDetails({ onExercisePress, workout }: WorkoutDetailsProps) {
  return (
    <>
      <Text style={styles.title}>{workout.name}</Text>
      <Text style={styles.summary}>
        {label(workout.fitnessGoal)} · {workout.estimatedDuration} estimated minutes · {workout.exercises.length} exercises
      </Text>
      <Text style={styles.metaTitle}>Target muscles</Text>
      <Text style={styles.metaText}>{workout.targetMuscles.join(', ') || 'Varied muscle groups'}</Text>

      <Text style={styles.sectionTitle}>Workout plan</Text>
      <View style={styles.list}>
        {workout.exercises.map((item, index) => (
          <Pressable key={item.exercise.id} onPress={() => onExercisePress(item.exercise.id)} style={styles.card}>
            <View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View>
            <View style={styles.details}>
              <Text style={styles.exerciseName}>{item.exercise.name}</Text>
              <Text style={styles.exerciseMeta}>
                {item.sets} sets · {item.repetitions ? `${item.repetitions} reps` : `${item.intervalSeconds} sec`}
                {' · '}{item.restSeconds} sec rest
              </Text>
              <Text style={styles.exerciseMeta}>
                {label(item.exercise.level || 'unspecified')} · {item.exercise.equipment || 'No equipment specified'}
              </Text>
              {item.exercise.instructions?.[0] ? (
                <Text numberOfLines={2} style={styles.description}>{item.exercise.instructions[0]}</Text>
              ) : null}
              <Text style={styles.openText}>View instructions →</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { color: '#17212b', fontSize: 28, fontWeight: '800' },
  summary: { color: '#66727d', lineHeight: 21, marginTop: 6 },
  metaTitle: { color: '#28343f', fontSize: 14, fontWeight: '800', marginTop: 18 },
  metaText: { color: '#66727d', lineHeight: 20, marginTop: 4, textTransform: 'capitalize' },
  sectionTitle: { color: '#17212b', fontSize: 21, fontWeight: '800', marginBottom: 12, marginTop: 28 },
  list: { gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 14, flexDirection: 'row', padding: 15 },
  number: { alignItems: 'center', backgroundColor: '#e9f1fa', borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
  numberText: { color: '#2563a6', fontWeight: '800' },
  details: { flex: 1, marginLeft: 12 },
  exerciseName: { color: '#17212b', fontSize: 17, fontWeight: '800' },
  exerciseMeta: { color: '#66727d', fontSize: 13, marginTop: 5, textTransform: 'capitalize' },
  description: { color: '#596570', lineHeight: 19, marginTop: 8 },
  openText: { color: '#2563a6', fontSize: 13, fontWeight: '800', marginTop: 9 },
});
