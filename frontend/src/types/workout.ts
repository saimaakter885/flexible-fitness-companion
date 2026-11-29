import type { Exercise } from '@/types/exercise';
import type { Weekday } from '@/types/schedule';

export type WorkoutDuration = 30 | 45 | 60;
export type PreferredTimePeriod = 'morning' | 'afternoon' | 'evening' | 'any';
export type FitnessGoal =
  | 'build_muscle'
  | 'improve_strength'
  | 'improve_endurance'
  | 'lose_weight'
  | 'general_fitness';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'expert';
export type WorkoutStatus = 'scheduled' | 'completed' | 'missed';
export type WorkoutLocation = 'home' | 'gym' | 'campus' | 'outdoors' | 'any';
export type EquipmentPreference =
  | 'full_gym'
  | 'dumbbell'
  | 'body_only'
  | 'bands'
  | 'barbell'
  | 'cable'
  | 'e-z curl bar'
  | 'exercise ball'
  | 'foam roll'
  | 'kettlebells'
  | 'machine'
  | 'medicine ball'
  | 'other';
export type MuscleFocus =
  | 'full_body'
  | 'upper_body'
  | 'lower_body'
  | 'push'
  | 'pull'
  | 'legs'
  | 'abdominals'
  | 'abductors'
  | 'adductors'
  | 'back'
  | 'biceps'
  | 'calves'
  | 'chest'
  | 'forearms'
  | 'glutes'
  | 'hamstrings'
  | 'lats'
  | 'lower back'
  | 'middle back'
  | 'neck'
  | 'quadriceps'
  | 'shoulders'
  | 'traps'
  | 'triceps';

export interface WorkoutPreferences {
  duration: WorkoutDuration;
  preferredTimePeriod: PreferredTimePeriod;
  fitnessGoal: FitnessGoal;
  experienceLevel: ExperienceLevel;
  equipment: EquipmentPreference;
  muscleFocus: MuscleFocus;
  location: WorkoutLocation;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: number;
  repetitions?: string;
  intervalSeconds?: number;
  restSeconds: number;
  estimatedMinutes: number;
}

export interface GeneratedWorkout {
  id: string;
  name: string;
  fitnessGoal: FitnessGoal;
  requestedDuration: WorkoutDuration;
  estimatedDuration: number;
  targetMuscles: string[];
  exercises: WorkoutExercise[];
  generation: number;
}

export interface AvailableTimeSlot {
  day: Weekday;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  scheduledDate?: string;
}

export interface WorkoutPreviewState {
  workout: GeneratedWorkout;
  slot: AvailableTimeSlot;
  notice?: string;
}

export interface AcceptedWorkout {
  id: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  workout: GeneratedWorkout;
  status: WorkoutStatus;
  scheduledDate?: string | null;
  rescheduledFrom?: string | null;
}
