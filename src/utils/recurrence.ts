import type { Activity, ActivityRecurrence } from '../types';
import { addDays, parseDateKey, toDateKey } from './date';

/**
 * Recurrencia simple v1 (documentada):
 * - none: la actividad solo aplica en su `date`.
 * - daily: aplica cada día desde `date` (inclusive) hacia el futuro.
 * - weekly: aplica el mismo día de la semana que `date`, cada 7 días, desde `date`.
 *
 * No se generan filas duplicadas en DB: la recurrencia se expande en lectura
 * para una fecha objetivo. La finalización/estado se guarda sobre la actividad base
 * (v1 simple). Los recordatorios se disparan cuando la ocurrencia coincide con hoy.
 */
export function occursOnDate(activity: Pick<Activity, 'date' | 'recurrence'>, targetDate: string): boolean {
  if (targetDate < activity.date) return false;
  if (activity.recurrence === 'none') return activity.date === targetDate;
  if (activity.recurrence === 'daily') return true;
  // weekly: same weekday
  const origin = parseDateKey(activity.date);
  const target = parseDateKey(targetDate);
  return origin.getDay() === target.getDay();
}

export function expandRecurrenceLabel(recurrence: ActivityRecurrence): string {
  switch (recurrence) {
    case 'none':
      return 'No se repite';
    case 'daily':
      return 'Diaria';
    case 'weekly':
      return 'Semanal';
  }
}

export function nextOccurrenceOnOrAfter(
  activity: Pick<Activity, 'date' | 'recurrence'>,
  fromDate: string,
): string | null {
  if (fromDate <= activity.date) return activity.date;
  if (activity.recurrence === 'none') return null;
  if (activity.recurrence === 'daily') return fromDate;
  // weekly
  const origin = parseDateKey(activity.date);
  const from = parseDateKey(fromDate);
  const diffDays = Math.floor((from.getTime() - origin.getTime()) / 86400000);
  const mod = ((diffDays % 7) + 7) % 7;
  const delta = mod === 0 ? 0 : 7 - mod;
  return toDateKey(addDaysToDate(from, delta));
}

function addDaysToDate(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function occurrenceDate(activity: Pick<Activity, 'date' | 'recurrence'>, targetDate: string): string | null {
  return occursOnDate(activity, targetDate) ? targetDate : null;
}

// re-export for consumers that need addDays with keys
export { addDays };
