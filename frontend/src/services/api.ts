import type { ScheduleActivity } from '@/types/schedule';
import type { Exercise } from '@/types/exercise';

const API_BASE_URL = 'http://localhost:8000/api';
export async function getExercises(): Promise<Exercise[]> {
    const response = await fetch(`${API_BASE_URL}/exercises/`);

    if (!response.ok) {
    throw new Error(`Failed to load exercises: ${response.status}`);
    }
    return response.json() as Promise<Exercise[]>;
}

type ScheduleData = Omit<ScheduleActivity, 'id'>;

interface ApiScheduleActivity {
  id: number | string;
  name: string;
  weekdays: ScheduleActivity['weekdays'];
  start_time: string;
  end_time: string;
}

function fromApi(item: ApiScheduleActivity): ScheduleActivity {
  return {
    id: String(item.id),
    name: item.name,
    weekdays: item.weekdays,
    startTime: item.start_time,
    endTime: item.end_time,
  };
}

function toApi(activity: ScheduleData) {
  return {
    name: activity.name,
    weekdays: activity.weekdays,
    start_time: activity.startTime,
    end_time: activity.endTime,
  };
}

export async function getSchedules(): Promise<ScheduleActivity[]> {
  const response = await fetch(`${API_BASE_URL}/schedules/`);
  if (!response.ok) {
    throw new Error('Failed to load schedules');
  }

  const data = await response.json() as ApiScheduleActivity[];
  return data.map(fromApi);
}

export async function createSchedule(activity: ScheduleData) {
  const response = await fetch(`${API_BASE_URL}/schedules/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toApi(activity)),
  });

  if (!response.ok) {
    throw new Error('Failed to create schedule');
  }

  return fromApi(await response.json());
}

export async function updateSchedule(id: string, activity: ScheduleData) {
  const response = await fetch(`${API_BASE_URL}/schedules/${id}/`, {
    method: 'PATCH',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(toApi(activity)),
  });

  if (!response.ok) {
    throw new Error('Failed to update schedule');
  }

  return fromApi(await response.json());
}

export async function deleteSchedule(id: string) {
  const response = await fetch(`${API_BASE_URL}/schedules/${id}/`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete schedule');
  }
}
