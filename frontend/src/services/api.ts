import type { ScheduleActivity } from '@/types/schedule';
import type { Exercise } from '@/types/exercise';
import type { AcceptedWorkout, AvailableTimeSlot, WorkoutStatus } from '@/types/workout';

const API_BASE_URL = 'http://localhost:8000/api';

function handleUnauthorized(response: Response, token: string | null) {
  if (response.status === 401 && localStorage.getItem('authToken') === token) {
    localStorage.removeItem('authToken');
    window.location.replace('/login');
    throw new Error('Session expired. Please log in again.');
  }
}

async function apiErrorMessage(response: Response, fallback: string) {
  try {
    const data = await response.json() as Record<string, unknown>;
    const firstValue = Object.values(data)[0];
    if (typeof firstValue === 'string') return firstValue;
    if (Array.isArray(firstValue) && typeof firstValue[0] === 'string') return firstValue[0];
  } catch {
    // Use the caller's message when the backend does not return JSON.
  }
  return fallback;
}

export async function getAdminStatus(): Promise<boolean> {
  const token = localStorage.getItem('authToken');
  if (!token) return false;

  const response = await fetch(`${API_BASE_URL}/is_admin/`, {
    headers: { Authorization: `Token ${token}` },
  });
  handleUnauthorized(response, token);
  if (response.status === 403) return false;
  if (!response.ok) throw new Error('Could not verify administrator access.');
  return true;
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

export type ExerciseInput = Omit<Exercise, 'id'>;

export async function getAdminExercise(exerciseId: string): Promise<Exercise> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/exercise/${encodeURIComponent(exerciseId)}/`, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error(await apiErrorMessage(response, 'Could not load this exercise.'));
  }
  return response.json() as Promise<Exercise>;
}

export async function createExercise(exercise: ExerciseInput): Promise<Exercise> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/exercise/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify(exercise),
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error(await apiErrorMessage(response, 'Could not create exercise.'));
  }
  return response.json() as Promise<Exercise>;
}

export async function updateExercise(
  exerciseId: string,
  exercise: ExerciseInput,
): Promise<Exercise> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/exercise/${encodeURIComponent(exerciseId)}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify(exercise),
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error(await apiErrorMessage(response, 'Could not update exercise.'));
  }
  return response.json() as Promise<Exercise>;
}

export async function deleteExercise(exerciseId: string): Promise<void> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/exercise/${encodeURIComponent(exerciseId)}/`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error(await apiErrorMessage(response, 'Could not delete exercise.'));
  }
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
  status: WorkoutStatus;
  scheduled_date: string | null;
  rescheduled_from: number | null;
}

function fromWorkoutApi(item: ApiSavedWorkout): AcceptedWorkout {
  return {
    id: String(item.id),
    day: item.day,
    startTime: item.start_time,
    endTime: item.end_time,
    workout: item.workout,
    status: item.status,
    scheduledDate: item.scheduled_date,
    rescheduledFrom: item.rescheduled_from == null
      ? null
      : String(item.rescheduled_from),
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
      scheduled_date: workout.scheduledDate,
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

export async function updateWorkoutStatus(id: string, status: WorkoutStatus) {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/workouts/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify({
      status: status,
    }),
  });
  handleUnauthorized(response, token);

  if (!response.ok) {
    throw new Error('Failed to update workout status');
  }
  return fromWorkoutApi(await response.json());
}

export async function deleteSavedWorkout(id: string): Promise<void> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/workouts/${id}/`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  handleUnauthorized(response, token);

  if (!response.ok) {
    throw new Error('Failed to delete workout');
  }
}

export async function rescheduleWorkout(id: string, slot: AvailableTimeSlot) {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/workouts/${id}/reschedule/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify({
      day: slot.day,
      scheduled_date: slot.scheduledDate,
      start_time: slot.startTime,
      end_time: slot.endTime,
    }),
  });
  handleUnauthorized(response, token);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to reschedule workout');
  }
  return fromWorkoutApi(await response.json());
}

export async function getWorkoutProgress() {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/workouts/progress/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
  handleUnauthorized(response, token);
  if (!response.ok) {
    throw new Error('Failed to load workout progress');
  }
  return response.json();
}

export interface FitnessGoal {
  weekly_workouts: number;
  weekly_minutes: number;
}

export async function getFitnessGoals(): Promise<FitnessGoal> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/workouts/goals/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
  handleUnauthorized(response, token);

  if (!response.ok) {
    throw new Error('Failed to load fitness goals');
  }
  return response.json();
}

export async function updateFitnessGoals(goals: FitnessGoal): Promise<FitnessGoal> {
  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/workouts/goals/`, {
    method: 'PATCH',
    headers: {
      Authorization: `Token ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(goals),
  });
  handleUnauthorized(response, token);

  if (!response.ok) {
    throw new Error('Failed to update fitness goals');
  }
  return response.json();
}
