export type ActivityStatus = 'pending' | 'in_progress' | 'completed';
export type ActivityPriority = 'low' | 'medium' | 'high';
/**
 * Recurrencia simple v1:
 * - none: ocurre solo en la fecha indicada.
 * - daily: se repite cada día a partir de `date` (inclusive).
 * - weekly: se repite el mismo día de la semana a partir de `date` (inclusive).
 */
export type ActivityRecurrence = 'none' | 'daily' | 'weekly';

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  priority: ActivityPriority;
  label: string;
  recurrence: ActivityRecurrence;
  reminderMinutesBefore: number | null; // null = sin recordatorio
  status: ActivityStatus;
  notifiedAt: string | null; // ISO timestamp of last fired reminder
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export type ActivityInput = Omit<Activity, 'id' | 'createdAt' | 'updatedAt' | 'notifiedAt'> & {
  id?: string;
};

export interface ActivityFilter {
  status?: ActivityStatus | 'all';
  priority?: ActivityPriority | 'all';
  label?: string;
  query?: string;
}
