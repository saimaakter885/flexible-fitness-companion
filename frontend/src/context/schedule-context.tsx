import { createContext, type PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import type { ScheduleActivity, Weekday } from '@/types/schedule';
import { getTodayWeekday } from '@/utils/schedule';
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '@/services/api';

type ScheduleContextValue = {
  activities: ScheduleActivity[];
  selectedDay: Weekday;
  addActivity: (activity: Omit<ScheduleActivity, 'id'>) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;
  setSelectedDay: (day: Weekday) => void;
  updateActivity: (id: string, activity: Omit<ScheduleActivity, 'id'>) => Promise<void>;
};

const ScheduleContext = createContext<ScheduleContextValue | null>(null);

export function ScheduleProvider({ children }: PropsWithChildren) {
  const [activities, setActivities] = useState<ScheduleActivity[]>([]);
  const [selectedDay, setSelectedDay] = useState<Weekday>(() => getTodayWeekday());
  useEffect(() => {
    const token = localStorage.getItem('authToken');

    if (!token) {
      setActivities([]);
      return;
    }
    getSchedules()
      .then(setActivities)
      .catch(() => console.warn('Schedule API unavailable; using frontend-only schedule state.'));
  }, []);

  const value = useMemo(
    () => ({
      activities,
      selectedDay,
      addActivity: async (activity: Omit<ScheduleActivity, 'id'>) => {
        try {
          const saved = await createSchedule(activity);
          setActivities((current) => [...current, saved]);
        } catch {
          const localActivity = {
            ...activity,
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          };
          setActivities((current) => [...current, localActivity]);
        }
      },
      deleteActivity: async (id: string) => {
        if (!id.startsWith('local-')) {
          try {
            await deleteSchedule(id);
          } catch {
            console.warn('Schedule API unavailable; deleting from frontend-only state.');
          }
        }
        setActivities((current) => current.filter((activity) => activity.id !== id));
      },
      setSelectedDay,
      updateActivity: async (id: string, activity: Omit<ScheduleActivity, 'id'>) => {
        if (!id.startsWith('local-')) {
          try {
            const saved = await updateSchedule(id, activity);
            setActivities((current) =>
              current.map((item) => (item.id === id ? saved : item)),
            );
            return;
          } catch {
            console.warn('Schedule API unavailable; updating frontend-only state.');
          }
        }
        setActivities((current) => current.map((item) =>
          item.id === id ? { ...activity, id } : item,
        ));
      },
    }),
    [activities, selectedDay],
  );

  return <ScheduleContext.Provider value={value}>{children}</ScheduleContext.Provider>;
}

export function useSchedule() {
  const value = useContext(ScheduleContext);

  if (!value) {
    throw new Error('useSchedule must be used inside ScheduleProvider.');
  }

  return value;
}
