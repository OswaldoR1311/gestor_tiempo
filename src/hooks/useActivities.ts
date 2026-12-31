import { useCallback, useEffect, useState } from 'react';
import type { Activity, ActivityFilter, ActivityInput, ActivityStatus } from '../types';
import {
  createActivity,
  deleteActivity,
  listActivitiesForDate,
  listActivitiesForWeek,
  listDistinctLabels,
  updateActivity,
  setActivityStatus,
} from '../repositories/activityRepository';
import { getWeekDays, startOfWeekMonday } from '../utils/date';

export function useDayActivities(date: string, filter: ActivityFilter) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listActivitiesForDate(date, filter);
      data.sort((a, b) => a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title));
      setActivities(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar actividades');
    } finally {
      setLoading(false);
    }
  }, [date, filter.status, filter.priority, filter.label, filter.query]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { activities, loading, error, refresh };
}

export function useWeekActivities(anchorDate: string, filter: ActivityFilter) {
  const [byDate, setByDate] = useState<Map<string, Activity[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const weekStart = startOfWeekMonday(anchorDate);
  const days = getWeekDays(weekStart);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const map = await listActivitiesForWeek(days, filter);
      setByDate(map);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar semana');
    } finally {
      setLoading(false);
    }
  }, [weekStart, filter.status, filter.priority, filter.label, filter.query]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { byDate, days, weekStart, loading, error, refresh };
}

export function useActivityActions(onDone: () => Promise<void> | void) {
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async <T>(fn: () => Promise<T>): Promise<T> => {
      setBusy(true);
      try {
        const result = await fn();
        await onDone();
        return result;
      } finally {
        setBusy(false);
      }
    },
    [onDone],
  );

  const create = useCallback((input: ActivityInput) => run(() => createActivity(input)), [run]);
  const update = useCallback(
    (id: string, patch: Partial<ActivityInput>) => run(() => updateActivity(id, patch)),
    [run],
  );
  const remove = useCallback((id: string) => run(() => deleteActivity(id)), [run]);
  const changeStatus = useCallback(
    (id: string, status: ActivityStatus) => run(() => setActivityStatus(id, status)),
    [run],
  );

  return { busy, create, update, remove, changeStatus };
}

export function useLabels() {
  const [labels, setLabels] = useState<string[]>([]);
  const refresh = useCallback(async () => {
    setLabels(await listDistinctLabels());
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return { labels, refresh };
}
