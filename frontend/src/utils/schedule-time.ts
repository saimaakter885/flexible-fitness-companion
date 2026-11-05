export type TimePeriod = 'AM' | 'PM';

const TWELVE_HOUR_TIME_PATTERN = /^(0?[1-9]|1[0-2]):([0-5]\d)$/;

export function isValidTwelveHourTime(value: string) {
  return TWELVE_HOUR_TIME_PATTERN.test(value.trim());
}

export function toStoredTime(value: string, period: TimePeriod) {
  const match = value.trim().match(TWELVE_HOUR_TIME_PATTERN);
  if (!match) return null;

  const hour = Number(match[1]);
  const minutes = match[2];
  const hour24 = period === 'AM' ? hour % 12 : (hour % 12) + 12;

  return `${String(hour24).padStart(2, '0')}:${minutes}`;
}

export function fromStoredTime(value: string): { period: TimePeriod; value: string } {
  const [storedHour, minutes] = value.split(':').map(Number);
  const period: TimePeriod = storedHour >= 12 ? 'PM' : 'AM';
  const displayHour = storedHour % 12 || 12;

  return {
    period,
    value: `${displayHour}:${String(minutes).padStart(2, '0')}`,
  };
}
