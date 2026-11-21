import { createContext, type PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import type { ScheduleActivity, Weekday } from '@/types/schedule';
import { getTodayWeekday } from '@/utils/schedule';
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '@/services/api';

type ScheduleContextValue = {
  activities: ScheduleActivity[];
  selectedDay: Weekday;
  addActivity: (activity: Omit<ScheduleActivity, 'id'>) => void;
  deleteActivity: (id: string) => void;
  setSelectedDay: (day: Weekday) => void;
  updateActivity: (id: string, activity: Omit<ScheduleActivity, 'id'>) => void;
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
      .catch((error) => console.error('Failed to load schedules:', error));
  }, []);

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
        setActivities((current) => current.filter((activity) => activity.id !== id));
      },
      setSelectedDay,
      updateActivity: async (id: string, activity: Omit<ScheduleActivity, 'id'>) => {
        const saved = await updateSchedule(id, activity);
        setActivities((current) =>
          current.map((item) => (item.id === id ? saved : item)),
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
