import { WEEKDAYS, type ScheduleActivity, type Weekday } from '@/types/schedule';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function getTodayWeekday(date = new Date()): Weekday {
  const sundayFirstIndex = date.getDay();
  return WEEKDAYS[(sundayFirstIndex + 6) % 7];
}

export function isValidTime(value: string) {
  return TIME_PATTERN.test(value);
}

export function timeToMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function sortActivitiesByStartTime(activities: ScheduleActivity[]) {
  return [...activities].sort((left, right) =>
    left.startTime.localeCompare(right.startTime),
  );
}

export function formatTime(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function findScheduleConflicts(
  activities: ScheduleActivity[],
  weekdays: Weekday[],
  startTime: string,
  endTime: string,
  excludeId?: string
): ScheduleActivity[] {
  const newStart = timeToMinutes(startTime);
  const newEnd = timeToMinutes(endTime);

  return activities.filter((activity) => {
    if (activity.id === excludeId) return false;

    const sharesDay = activity.weekdays.some((day) =>
      weekdays.includes(day)
    );

    const overlaps =
      newStart < timeToMinutes(activity.endTime) &&
      newEnd > timeToMinutes(activity.startTime);

    return sharesDay && overlaps;
  });
}
