import type { ScheduleActivity, Weekday } from '@/types/schedule';
import type { AcceptedWorkout, AvailableTimeSlot, PreferredTimePeriod } from '@/types/workout';

export const WORKOUT_DAY_START_MINUTES = 6 * 60;
export const WORKOUT_DAY_END_MINUTES = 22 * 60;

export const TIME_PERIODS: Record<PreferredTimePeriod, { end: number; label: string; start: number }> = {
  morning: { start: 6 * 60, end: 12 * 60, label: 'Morning (6:00 AM–12:00 PM)' },
  afternoon: { start: 12 * 60, end: 17 * 60, label: 'Afternoon (12:00–5:00 PM)' },
  evening: { start: 17 * 60, end: 22 * 60, label: 'Evening (5:00–10:00 PM)' },
  any: { start: WORKOUT_DAY_START_MINUTES, end: WORKOUT_DAY_END_MINUTES, label: 'Any time' },
};

interface TimeBlock {
  start: number;
  end: number;
}

function timeToMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

function mergeTimeBlocks(blocks: TimeBlock[]) {
  const sorted = blocks
    .filter((block) => block.end > WORKOUT_DAY_START_MINUTES && block.start < WORKOUT_DAY_END_MINUTES)
    .map((block) => ({
      start: Math.max(block.start, WORKOUT_DAY_START_MINUTES),
      end: Math.min(block.end, WORKOUT_DAY_END_MINUTES),
    }))
    .sort((left, right) => left.start - right.start);

  return sorted.reduce<TimeBlock[]>((merged, block) => {
    const previous = merged[merged.length - 1];
    if (!previous || block.start > previous.end) {
      merged.push({ ...block });
    } else {
      previous.end = Math.max(previous.end, block.end);
    }
    return merged;
  }, []);
}

function getOccupiedBlocks(
  day: Weekday,
  activities: ScheduleActivity[],
  acceptedWorkouts: AcceptedWorkout[],
) {
  const activityBlocks = activities
    .filter((activity) => activity.weekdays.includes(day))
    .map((activity) => ({
      start: timeToMinutes(activity.startTime),
      end: timeToMinutes(activity.endTime),
    }));
  const workoutBlocks = acceptedWorkouts
    .filter((workout) => workout.day === day && workout.status !== 'missed')
    .map((workout) => ({
      start: timeToMinutes(workout.startTime),
      end: timeToMinutes(workout.endTime),
    }));

  return mergeTimeBlocks([...activityBlocks, ...workoutBlocks]);
}

export function findAvailableTimeSlots(
  day: Weekday,
  durationMinutes: number,
  activities: ScheduleActivity[],
  acceptedWorkouts: AcceptedWorkout[],
): AvailableTimeSlot[] {
  const occupied = getOccupiedBlocks(day, activities, acceptedWorkouts);
  const slots: AvailableTimeSlot[] = [];
  let cursor = WORKOUT_DAY_START_MINUTES;

  for (const block of occupied) {
    if (block.start - cursor >= durationMinutes) {
      for (let start = cursor; start + durationMinutes <= block.start; start += durationMinutes) {
        slots.push({
          day,
          startTime: minutesToTime(start),
          endTime: minutesToTime(start + durationMinutes),
          durationMinutes,
        });
      }
    }
    cursor = Math.max(cursor, block.end);
  }

  if (WORKOUT_DAY_END_MINUTES - cursor >= durationMinutes) {
    for (let start = cursor; start + durationMinutes <= WORKOUT_DAY_END_MINUTES; start += durationMinutes) {
      slots.push({
        day,
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + durationMinutes),
        durationMinutes,
      });
    }
  }

  return slots;
}

export function prioritizeSlotsForPeriod(
  slots: AvailableTimeSlot[],
  period: PreferredTimePeriod,
) {
  if (period === 'any') return { orderedSlots: slots, preferredSlotCount: slots.length };
  const bounds = TIME_PERIODS[period];
  const preferred = slots.filter((slot) =>
    timeToMinutes(slot.startTime) >= bounds.start && timeToMinutes(slot.endTime) <= bounds.end,
  );
  const preferredStarts = new Set(preferred.map((slot) => slot.startTime));
  const distanceFromPeriod = (slot: AvailableTimeSlot) => {
    const start = timeToMinutes(slot.startTime);
    const end = timeToMinutes(slot.endTime);
    if (end <= bounds.start) return bounds.start - end;
    if (start >= bounds.end) return start - bounds.end;
    return 0;
  };
  const outside = slots
    .filter((slot) => !preferredStarts.has(slot.startTime))
    .sort((left, right) => distanceFromPeriod(left) - distanceFromPeriod(right));
  return { orderedSlots: [...preferred, ...outside], preferredSlotCount: preferred.length };
}

export function findNextAvailableSlot(
  durationMinutes: number,
  activities: ScheduleActivity[],
  acceptedWorkouts: AcceptedWorkout[],
): AvailableTimeSlot | null {
  if (durationMinutes <= 0) return null;
  const days: Weekday[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const date = new Date(now);
    date.setDate(now.getDate() + i);
    const day = days[date.getDay()];
    const scheduledDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const workouts = acceptedWorkouts.filter((workout) =>
      workout.status === 'scheduled' && (!workout.scheduledDate || workout.scheduledDate === scheduledDate)
    );
    const slots = findAvailableTimeSlots(day, durationMinutes, activities, workouts);
    const nextSlot = slots.find((slot) =>
      new Date(`${scheduledDate}T${slot.startTime}:00`) > now
    );
    if (nextSlot) {
      return { ...nextSlot, scheduledDate };
    }
  }
  return null;
}

export function getNextScheduledDate(day: Weekday) {
  const days: Weekday[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const date = new Date();
  const difference = (days.indexOf(day) - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + difference);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function findAvailableSlotsForDate(
  day: Weekday,
  scheduledDate: string,
  durationMinutes: number,
  activities: ScheduleActivity[],
  acceptedWorkouts: AcceptedWorkout[],
): AvailableTimeSlot[] {
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) return [];

  const now = new Date();
  const workouts = acceptedWorkouts.filter((workout) =>
    workout.status === 'scheduled' &&
    (!workout.scheduledDate || workout.scheduledDate === scheduledDate)
  );
  const slots = findAvailableTimeSlots(day, durationMinutes, activities, workouts);

  return slots
    .filter((slot) => new Date(`${scheduledDate}T${slot.startTime}:00`) > now)
    .map((slot) => ({ ...slot, scheduledDate }));
}

export function shiftAvailableSlotLater(
  slot: AvailableTimeSlot,
  shiftMinutes: number,
  activities: ScheduleActivity[],
  acceptedWorkouts: AcceptedWorkout[],
): AvailableTimeSlot | null {
  if (!Number.isFinite(shiftMinutes) || shiftMinutes <= 0) return null;

  const shiftedStart = timeToMinutes(slot.startTime) + shiftMinutes;
  const shiftedEnd = timeToMinutes(slot.endTime) + shiftMinutes;
  if (shiftedStart < WORKOUT_DAY_START_MINUTES || shiftedEnd > WORKOUT_DAY_END_MINUTES) {
    return null;
  }

  const relevantWorkouts = acceptedWorkouts
    .filter((workout) =>
      workout.day === slot.day &&
      workout.status === 'scheduled' &&
      (!slot.scheduledDate || !workout.scheduledDate || workout.scheduledDate === slot.scheduledDate)
    );
  const overlaps = getOccupiedBlocks(slot.day, activities, relevantWorkouts).some(
    (block) => shiftedStart < block.end && shiftedEnd > block.start,
  );

  if (overlaps) return null;

  return {
    ...slot,
    startTime: minutesToTime(shiftedStart),
    endTime: minutesToTime(shiftedEnd),
    durationMinutes: shiftedEnd - shiftedStart,
  };
}
