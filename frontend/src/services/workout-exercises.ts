import preparedExercises from '../../../data/exercises_prepared.json';

import { getExercises } from '@/services/api';
import type { Exercise } from '@/types/exercise';

interface PreparedExercise {
  category?: string;
  equipment?: string | null;
  estimated_duration?: number;
  fitness_goals?: string[];
  force?: string | null;
  id?: string;
  images?: string[];
  instructions?: string[];
  level?: string;
  locations?: string[];
  mechanic?: string | null;
  name?: string;
  primaryMuscles?: string[];
  required_items?: string[];
  secondaryMuscles?: string[];
}

function fromPreparedExercise(item: PreparedExercise, index: number): Exercise {
  return {
    id: index + 1,
    exercise_id: item.id ?? `exercise-${index + 1}`,
    name: item.name?.trim() || `Exercise ${index + 1}`,
    level: item.level ?? '',
    category: item.category ?? '',
    equipment: item.equipment ?? null,
    force: item.force ?? null,
    mechanic: item.mechanic ?? null,
    primary_muscles: item.primaryMuscles ?? [],
    secondary_muscles: item.secondaryMuscles ?? [],
    instructions: item.instructions ?? [],
    images: item.images ?? [],
    required_items: item.required_items ?? [],
    locations: item.locations ?? [],
    fitness_goals: item.fitness_goals ?? [],
    estimated_duration: item.estimated_duration ?? 0,
  };
}

const localExercises = (preparedExercises as PreparedExercise[]).map(fromPreparedExercise);

export async function getWorkoutExercises(): Promise<Exercise[]> {
  try {
    const exercises = await getExercises();
    if (exercises.length > 0) return exercises;
  } catch {
    console.warn('Exercise API unavailable; using the existing local exercise dataset.');
  }
  return localExercises;
}
