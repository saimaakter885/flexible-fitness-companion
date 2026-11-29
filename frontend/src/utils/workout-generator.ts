import type { Exercise } from '@/types/exercise';
import type {
  EquipmentPreference,
  GeneratedWorkout,
  MuscleFocus,
  WorkoutExercise,
  WorkoutLocation,
  WorkoutPreferences,
} from '@/types/workout';

const FOCUS_MUSCLES: Record<MuscleFocus, string[]> = {
  full_body: [],
  upper_body: ['biceps', 'chest', 'forearms', 'lats', 'middle back', 'shoulders', 'traps', 'triceps'],
  lower_body: ['abductors', 'adductors', 'calves', 'glutes', 'hamstrings', 'quadriceps'],
  push: ['chest', 'shoulders', 'triceps', 'quadriceps', 'glutes'],
  pull: ['biceps', 'forearms', 'hamstrings', 'lats', 'middle back', 'traps'],
  legs: ['abductors', 'adductors', 'calves', 'glutes', 'hamstrings', 'quadriceps'],
  abdominals: ['abdominals'],
  abductors: ['abductors'],
  adductors: ['adductors'],
  back: ['lats', 'lower back', 'middle back', 'traps'],
  biceps: ['biceps'],
  calves: ['calves'],
  chest: ['chest'],
  forearms: ['forearms'],
  glutes: ['glutes'],
  hamstrings: ['hamstrings'],
  lats: ['lats'],
  'lower back': ['lower back'],
  'middle back': ['middle back'],
  neck: ['neck'],
  quadriceps: ['quadriceps'],
  shoulders: ['shoulders'],
  traps: ['traps'],
  triceps: ['triceps'],
};

const BODY_ONLY_NAMES = new Set(['body only']);

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function exerciseEquipment(exercise: Exercise) {
  return [exercise.equipment, ...(exercise.required_items ?? [])]
    .filter((item): item is string => Boolean(item?.trim()))
    .map(normalize);
}

function supportsEquipment(exercise: Exercise, preference: EquipmentPreference) {
  if (preference === 'full_gym') return true;
  const required = exerciseEquipment(exercise);
  if (preference === 'body_only') {
    return required.length === 0 || required.every((item) => BODY_ONLY_NAMES.has(item));
  }
  return required.length === 0 || required.every((item) =>
    BODY_ONLY_NAMES.has(item) || item.includes(preference),
  );
}

function supportsLocation(exercise: Exercise, location: WorkoutLocation) {
  if (location === 'any') return true;
  return (exercise.locations ?? []).map(normalize).includes(location);
}

function supportsFocus(exercise: Exercise, focus: MuscleFocus) {
  const desired = FOCUS_MUSCLES[focus];
  if (desired.length === 0) return true;
  const muscles = [...(exercise.primary_muscles ?? []), ...(exercise.secondary_muscles ?? [])]
    .map(normalize);
  return muscles.some((muscle) => desired.includes(muscle));
}

function hash(value: string) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0;
  }
  return result;
}

function programExercise(exercise: Exercise, preferences: WorkoutPreferences): WorkoutExercise {
  if (preferences.fitnessGoal === 'improve_endurance' || preferences.fitnessGoal === 'lose_weight') {
    return {
      exercise,
      sets: preferences.experienceLevel === 'beginner' ? 2 : 3,
      intervalSeconds: preferences.experienceLevel === 'expert' ? 60 : 45,
      restSeconds: preferences.experienceLevel === 'beginner' ? 45 : 30,
      estimatedMinutes: Math.max(1, exercise.estimated_duration || 5),
    };
  }
  const strength = preferences.fitnessGoal === 'improve_strength';
  return {
    exercise,
    sets: preferences.experienceLevel === 'beginner' ? 3 : strength ? 4 : 3,
    repetitions: strength ? '4–6' : preferences.fitnessGoal === 'build_muscle' ? '8–12' : '10–15',
    restSeconds: strength ? 120 : preferences.experienceLevel === 'beginner' ? 60 : 75,
    estimatedMinutes: Math.max(1, exercise.estimated_duration || 5),
  };
}

function displayLabel(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function getMatchingExercises(exercises: Exercise[], preferences: WorkoutPreferences) {
  return exercises.filter((exercise) => {
    const duration = Number(exercise.estimated_duration);
    return Boolean(exercise.name?.trim())
      && exercise.level === preferences.experienceLevel
      && (exercise.fitness_goals ?? []).includes(preferences.fitnessGoal)
      && supportsLocation(exercise, preferences.location)
      && supportsEquipment(exercise, preferences.equipment)
      && supportsFocus(exercise, preferences.muscleFocus)
      && Number.isFinite(duration)
      && duration > 0
      && duration <= preferences.duration;
  });
}

export function generateWorkout(
  exercises: Exercise[],
  preferences: WorkoutPreferences,
  generation = 0,
): GeneratedWorkout | null {
  const rankedCandidates = getMatchingExercises(exercises, preferences)
    .map((exercise) => ({
      exercise,
      rank: hash(exercise.exercise_id),
    }))
    .sort((left, right) => left.rank - right.rank)
    .map(({ exercise }) => exercise);
  const rotation = rankedCandidates.length > 0
    ? (generation * Math.max(1, Math.floor(rankedCandidates.length / 3))) % rankedCandidates.length
    : 0;
  const candidates = [
    ...rankedCandidates.slice(rotation),
    ...rankedCandidates.slice(0, rotation),
  ];

  const selected: WorkoutExercise[] = [];
  const usedMuscles = new Set<string>();
  let estimatedDuration = 0;

  for (const preferNewMuscles of [true, false]) {
    for (const exercise of candidates) {
      if (selected.some((item) => item.exercise.id === exercise.id)) continue;
      const primaryMuscles = (exercise.primary_muscles ?? []).map(normalize);
      if (preferNewMuscles && primaryMuscles.length > 0
        && primaryMuscles.every((muscle) => usedMuscles.has(muscle))) continue;
      const programmed = programExercise(exercise, preferences);
      const transitionMinutes = selected.length > 0 ? 1 : 0;
      if (estimatedDuration + programmed.estimatedMinutes + transitionMinutes > preferences.duration) {
        continue;
      }
      selected.push(programmed);
      primaryMuscles.forEach((muscle) => usedMuscles.add(muscle));
      estimatedDuration += programmed.estimatedMinutes + transitionMinutes;
      if (selected.length >= 8 || estimatedDuration >= preferences.duration - 4) break;
    }
    if (selected.length >= 8 || estimatedDuration >= preferences.duration - 4) break;
  }

  if (selected.length === 0) return null;
  const targetMuscles = [...new Set(selected.flatMap((item) => item.exercise.primary_muscles ?? []))];
  return {
    id: `workout-${Date.now()}-${generation}`,
    name: `${displayLabel(preferences.muscleFocus)} ${displayLabel(preferences.fitnessGoal)} Workout`,
    fitnessGoal: preferences.fitnessGoal,
    requestedDuration: preferences.duration,
    estimatedDuration,
    targetMuscles,
    exercises: selected,
    generation,
  };
}
