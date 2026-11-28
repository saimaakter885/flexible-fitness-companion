import type { ScheduleActivity } from '@/types/schedule';
import type { Exercise } from '@/types/exercise';
import type { AcceptedWorkout } from '@/types/workout';

const API_BASE_URL = 'http://localhost:8000/api';

function handleUnauthorized(response: Response, token: string | null) {
  if (response.status === 401 && localStorage.getItem('authToken') === token) {
    localStorage.removeItem('authToken');
    window.location.replace('/login');
    throw new Error('Session expired. Please log in again.');
  }
}

export async function getExercises(): Promise<Exercise[]> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/exercises/`, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });

  handleUnauthorized(response, token);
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
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/schedules/`, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });

  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to load schedules');
  }

  const data = await response.json() as ApiScheduleActivity[];
  return data.map(fromApi);
}

export async function createSchedule(activity: ScheduleData) {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/schedules/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify(toApi(activity)),
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to create schedule');
  }
  return fromApi(await response.json());
}

export async function updateSchedule(id: string, activity: ScheduleData) {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/schedules/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify(toApi(activity)),
  });

  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to update schedule');
  }

  return fromApi(await response.json());
}

export async function deleteSchedule(id: string) {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/schedules/${id}/`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to delete schedule');
  }
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string
) {
  const response = await fetch(`${API_BASE_URL}/register/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      full_name: fullName,
      email: email,
      password: password,
      confirm_password: confirmPassword,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(JSON.stringify(error));
  }
  return response.json();
}

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email,
      password: password,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(JSON.stringify(error));
  }
  return response.json();
}

interface ApiSavedWorkout {
  id: number;
  day: AcceptedWorkout['day'];
  start_time: string;
  end_time: string;
  workout: AcceptedWorkout['workout'];
}

function fromWorkoutApi(item: ApiSavedWorkout): AcceptedWorkout {
  return {
    id: String(item.id),
    day: item.day,
    startTime: item.start_time,
    endTime: item.end_time,
    workout: item.workout,
  };
}

export async function getSavedWorkouts(): Promise<AcceptedWorkout[]> {
  const token = localStorage.getItem('authToken');

  const response = await fetch(`${API_BASE_URL}/workouts/`, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to load workouts');
  }

  const data = await response.json() as ApiSavedWorkout[];
  return data.map(fromWorkoutApi);
}

export async function createSavedWorkout(workout: Omit<AcceptedWorkout, 'id'>) {
  const token = localStorage.getItem('authToken');

  const response = await fetch(`${API_BASE_URL}/workouts/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify({
      day: workout.day,
      start_time: workout.startTime,
      end_time: workout.endTime,
      workout: workout.workout,
    }),
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to save workout');
  }

  return fromWorkoutApi(await response.json());
}
