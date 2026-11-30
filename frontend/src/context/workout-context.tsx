import { createContext, type PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { useSchedule } from '@/context/schedule-context';
import { getWorkoutExercises } from '@/services/workout-exercises';
import type { Exercise } from '@/types/exercise';
import type { Weekday } from '@/types/schedule';
import type {
  AcceptedWorkout,
  AvailableTimeSlot,
  WorkoutPreferences,
  WorkoutPreviewState,
  WorkoutStatus,
} from '@/types/workout';
import { generateWorkout } from '@/utils/workout-generator';
import { findAvailableSlotsForDate, getNextScheduledDate, prioritizeSlotsForPeriod, shiftAvailableSlotLater, TIME_PERIODS } from '@/utils/workout-scheduling';
import { getSavedWorkouts, createSavedWorkout, deleteSavedWorkout, updateWorkoutStatus, rescheduleWorkout} from '@/services/api';
import { useAuth } from '@/context/auth-context';

const DEFAULT_PREFERENCES: WorkoutPreferences = {
  duration: 30,
  preferredTimePeriod: 'any',
  fitnessGoal: 'general_fitness',
  experienceLevel: 'beginner',
  equipment: 'body_only',
  muscleFocus: 'full_body',
  location: 'any',
};

type GenerationResult = { success: true } | { success: false; message: string };

interface WorkoutContextValue {
  acceptedWorkouts: AcceptedWorkout[];
  canShiftPreviewLater: boolean;
  cancelPreview: () => void;
  acceptPreview: () => Promise<AcceptedWorkout | null>;
  generate: (day: Weekday, nextPreferences?: WorkoutPreferences) => Promise<GenerationResult>;
  generationDay: Weekday | null;
  isGenerating: boolean;
  moveToNextSlot: () => GenerationResult;
  preferences: WorkoutPreferences;
  preview: WorkoutPreviewState | null;
  regenerate: () => Promise<GenerationResult>;
  setGenerationDay: (day: Weekday) => void;
  setPreferences: (preferences: WorkoutPreferences) => void;
  shiftPreviewLater: () => GenerationResult;
  changeWorkoutStatus: (id: string, status: WorkoutStatus) => Promise<void>;
  deleteAcceptedWorkout: (id: string) => Promise<void>;
  rescheduleMissedWorkout: (id: string, slot: AvailableTimeSlot) => Promise<AcceptedWorkout>;
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

export function WorkoutProvider({ children }: PropsWithChildren) {
  const { token } = useAuth();
  const { activities } = useSchedule();
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [generationDay, setGenerationDay] = useState<Weekday | null>(null);
  const [preview, setPreview] = useState<WorkoutPreviewState | null>(null);
  const [acceptedWorkouts, setAcceptedWorkouts] = useState<AcceptedWorkout[]>([]);
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  useEffect(() => {
    let active = true;
    setAcceptedWorkouts([]);
    setPreview(null);

    if (token) {
      getSavedWorkouts()
        .then((data) => {
          if (active) setAcceptedWorkouts(data);
        })
        .catch(() => {
          if (active) console.warn('Failed to load workouts.');
        });
    }

    return () => {
      active = false;
    };
  }, [token]);

  async function loadExercises() {
    if (exercises) return exercises;
    const loaded = await getWorkoutExercises();
    setExercises(loaded);
    return loaded;
  }

  async function generate(
    day: Weekday,
    nextPreferences: WorkoutPreferences = preferences,
  ): Promise<GenerationResult> {
    setIsGenerating(true);
    try {
      const scheduledDate = getNextScheduledDate(day);
      const availableSlots = findAvailableSlotsForDate(day, scheduledDate, nextPreferences.duration, activities, acceptedWorkouts,);
      const { orderedSlots: slots, preferredSlotCount } = prioritizeSlotsForPeriod(
        availableSlots,
        nextPreferences.preferredTimePeriod,
      );
      if (slots.length === 0) {
        return {
          success: false,
          message: `No ${nextPreferences.duration}-minute opening is available on ${day} between 6:00 AM and 10:00 PM.`,
        };
      }
      const dataset = await loadExercises();
      const workout = generateWorkout(dataset, nextPreferences, 0);
      if (!workout) {
        return {
          success: false,
          message: 'No exercises match all of these preferences. Try another location, equipment option, focus, or experience level.',
        };
      }
      setGenerationDay(day);
      setPreferences(nextPreferences);
      const usedFallback = nextPreferences.preferredTimePeriod !== 'any' && preferredSlotCount === 0;
      setPreview({
        workout,
        slot: slots[0],
        notice: usedFallback
          ? `No ${TIME_PERIODS[nextPreferences.preferredTimePeriod].label.toLowerCase()} opening was available, so we used the earliest opening outside that period.`
          : undefined,
      });
      return { success: true };
    } catch (error) {
      console.error('Failed to generate workout:', error);
      return {
        success: false,
        message: 'The exercise dataset could not be loaded. Check the app connection and try again.',
      };
    } finally {
      setIsGenerating(false);
    }
  }

  async function regenerate(): Promise<GenerationResult> {
    if (!preview) return { success: false, message: 'There is no workout preview to regenerate.' };
    setIsGenerating(true);
    try {
      const dataset = await loadExercises();
      const nextGeneration = preview.workout.generation + 1;
      const workout = generateWorkout(dataset, preferences, nextGeneration);
      if (!workout) {
        return { success: false, message: 'There are not enough matching exercises for another workout.' };
      }
      setPreview((current) => current ? { ...current, workout } : null);
      return { success: true };
    } catch (error) {
      console.error('Failed to regenerate workout:', error);
      return { success: false, message: 'The exercise dataset could not be loaded. Try again.' };
    } finally {
      setIsGenerating(false);
    }
  }

  function moveToNextSlot(): GenerationResult {
    if (!preview) return { success: false, message: 'There is no workout preview to move.' };
    const scheduledDate = preview.slot.scheduledDate || getNextScheduledDate(preview.slot.day);
    const availableSlots = findAvailableSlotsForDate(
      preview.slot.day,
      scheduledDate,
      preview.workout.requestedDuration,
      activities,
      acceptedWorkouts,
    );
    const { orderedSlots: slots, preferredSlotCount } = prioritizeSlotsForPeriod(
      availableSlots,
      preferences.preferredTimePeriod,
    );
    const currentIndex = slots.findIndex((slot) => slot.startTime === preview.slot.startTime);
    const nextSlot = slots[currentIndex + 1];
    if (!nextSlot) {
      return { success: false, message: `There are no later openings on ${preview.slot.day}.` };
    }
    const nextIndex = currentIndex + 1;
    const movedOutsidePreference = preferences.preferredTimePeriod !== 'any'
      && nextIndex >= preferredSlotCount;
    const notice = movedOutsidePreference
      ? `No more ${TIME_PERIODS[preferences.preferredTimePeriod].label.toLowerCase()} openings are available. This is the next opening outside that period.`
      : undefined;
    setPreview((current) => current ? { ...current, slot: nextSlot, notice } : null);
    return { success: true };
  }

  function shiftPreviewLater(): GenerationResult {
    if (!preview) return { success: false, message: 'There is no workout preview to move.' };
    const shiftedSlot = shiftAvailableSlotLater(preview.slot, 10, activities, acceptedWorkouts);
    if (!shiftedSlot) {
      return { success: false, message: 'This workout cannot move another 10 minutes without a schedule conflict.' };
    }
    setPreview((current) => current ? { ...current, slot: shiftedSlot } : null);
    return { success: true };
  }

  async function acceptPreview() {
    if (!preview) return null;
    const accepted = await createSavedWorkout({
      day: preview.slot.day,
      scheduledDate: preview.slot.scheduledDate,
      startTime: preview.slot.startTime,
      endTime: preview.slot.endTime,
      workout: preview.workout,
      status: 'scheduled',
    });
    setAcceptedWorkouts((current) => [...current, accepted]);
    setPreview(null);
    return accepted;
  }

  async function changeWorkoutStatus(id: string, status: WorkoutStatus) {
    const updated = await updateWorkoutStatus(id, status);
    setAcceptedWorkouts((current) =>
      current.map((workout) =>
        workout.id === id ? updated : workout
      )
    );
  }

  async function deleteAcceptedWorkout(id: string) {
    await deleteSavedWorkout(id);
    setAcceptedWorkouts((current) => current.filter((workout) => workout.id !== id));
  }

  async function rescheduleMissedWorkout(id: string, slot: AvailableTimeSlot) {
    const original = acceptedWorkouts.find((workout) => workout.id === id);

    if (!original || original.status !== 'missed') {
      throw new Error('Only missed workouts can be rescheduled.');
    }
    if (acceptedWorkouts.some((workout) => workout.rescheduledFrom === id)) {
      throw new Error('Workout already rescheduled.');
    }

    const rescheduled = await rescheduleWorkout(id, slot);
    setAcceptedWorkouts((current) => [...current, rescheduled]);
    return rescheduled;
  }

  const value = useMemo<WorkoutContextValue>(() => ({
    acceptedWorkouts,
    acceptPreview,
    canShiftPreviewLater: preview
      ? shiftAvailableSlotLater(preview.slot, 10, activities, acceptedWorkouts) !== null
      : false,
    changeWorkoutStatus,
    deleteAcceptedWorkout,
    rescheduleMissedWorkout,
    cancelPreview: () => setPreview(null),
    generate,
    generationDay,
    isGenerating,
    moveToNextSlot,
    preferences,
    preview,
    regenerate,
    setGenerationDay,
    setPreferences,
    shiftPreviewLater,
  // Functions intentionally close over the latest schedule and workout state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [acceptedWorkouts, activities, exercises, generationDay, isGenerating, preferences, preview]);

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>;
}

export function useWorkout() {
  const value = useContext(WorkoutContext);
  if (!value) throw new Error('useWorkout must be used inside WorkoutProvider.');
  return value;
}
