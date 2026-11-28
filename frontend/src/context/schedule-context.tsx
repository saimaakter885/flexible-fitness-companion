import { createContext, type PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import type { ScheduleActivity, Weekday } from '@/types/schedule';
import { getTodayWeekday } from '@/utils/schedule';
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '@/services/api';
import { useAuth } from '@/context/auth-context';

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
  const { token } = useAuth();
  const [activities, setActivities] = useState<ScheduleActivity[]>([]);
  const [selectedDay, setSelectedDay] = useState<Weekday>(() => getTodayWeekday());
  useEffect(() => {
    let active = true;
    setActivities([]);
    if (token) {
      getSchedules()
        .then((data) => {
          if (active) setActivities(data);
        })
        .catch(() => {
          if (active) console.warn('Failed to load schedules.');
        });
    }
    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      activities,
      selectedDay,
      addActivity: async (activity: Omit<ScheduleActivity, 'id'>) => {
        const saved = await createSchedule(activity);
        setActivities((current) => [...current, saved]);
      },
      deleteActivity: async (id: string) => {
        await deleteSchedule(id);
        setActivities((current) =>
          current.filter((activity) => activity.id !== id)
        );
      },
      setSelectedDay,
      updateActivity: async (id: string, activity: Omit<ScheduleActivity, 'id'>) => {
        const saved = await updateSchedule(id, activity);
        setActivities((current) =>
          current.map((item) => (item.id === id ? saved : item))
        );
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
