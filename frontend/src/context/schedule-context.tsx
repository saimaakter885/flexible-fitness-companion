import { createContext, type PropsWithChildren, useContext, useMemo, useState } from 'react';

import type { ScheduleActivity, Weekday } from '@/types/schedule';
import { getTodayWeekday } from '@/utils/schedule';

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

  const value = useMemo(
    () => ({
      activities,
      selectedDay,
      addActivity: (activity: Omit<ScheduleActivity, 'id'>) => {
        setActivities((current) => [
          ...current,
          { ...activity, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` },
        ]);
      },
      deleteActivity: (id: string) => {
        setActivities((current) => current.filter((activity) => activity.id !== id));
      },
      setSelectedDay,
      updateActivity: (id: string, activity: Omit<ScheduleActivity, 'id'>) => {
        setActivities((current) =>
          current.map((item) => (item.id === id ? { ...activity, id } : item)),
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
