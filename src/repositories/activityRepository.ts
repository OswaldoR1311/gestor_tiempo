import { getDb, persistDb, type SqlRunner } from '../db';
import type { Activity, ActivityFilter, ActivityInput, ActivityPriority, ActivityRecurrence, ActivityStatus } from '../types';
import { occursOnDate } from '../utils/recurrence';
import { createId } from '../utils/id';

interface ActivityRow {
  id: string;
  title: string;
  description: string;
  date: string;
  start_time: string;
  end_time: string;
  priority: string;
  label: string;
  recurrence: string;
  reminder_minutes_before: number | null;
  status: string;
  notified_at: string | null;
  created_at: string;
  updated_at: string;
}

function rowToActivity(row: ActivityRow): Activity {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    priority: row.priority as ActivityPriority,
    label: row.label,
    recurrence: row.recurrence as ActivityRecurrence,
    reminderMinutesBefore: row.reminder_minutes_before,
    status: row.status as ActivityStatus,
    notifiedAt: row.notified_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function nowIso(): string {
  return new Date().toISOString();
}

export async function listActivities(): Promise<Activity[]> {
  const db = await getDb();
  const rows = db.all<ActivityRow>(
    `SELECT * FROM activities ORDER BY date ASC, start_time ASC, created_at ASC`,
  );
  return rows.map(rowToActivity);
}

export async function getActivity(id: string): Promise<Activity | undefined> {
  const db = await getDb();
  const row = db.get<ActivityRow>(`SELECT * FROM activities WHERE id = ?`, [id]);
  return row ? rowToActivity(row) : undefined;
}

export async function createActivity(input: ActivityInput): Promise<Activity> {
  const db = await getDb();
  const now = nowIso();
  const activity: Activity = {
    id: input.id ?? createId(),
    title: input.title.trim(),
    description: (input.description ?? '').trim(),
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    priority: input.priority,
    label: (input.label ?? '').trim(),
    recurrence: input.recurrence,
    reminderMinutesBefore: input.reminderMinutesBefore,
    status: input.status,
    notifiedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  insertActivity(db, activity);
  await persistDb();
  return activity;
}

function insertActivity(db: SqlRunner, activity: Activity): void {
  db.run(
    `INSERT INTO activities (
      id, title, description, date, start_time, end_time, priority, label, recurrence,
      reminder_minutes_before, status, notified_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      activity.id,
      activity.title,
      activity.description,
      activity.date,
      activity.startTime,
      activity.endTime,
      activity.priority,
      activity.label,
      activity.recurrence,
      activity.reminderMinutesBefore,
      activity.status,
      activity.notifiedAt,
      activity.createdAt,
      activity.updatedAt,
    ],
  );
}

export async function updateActivity(id: string, patch: Partial<ActivityInput>): Promise<Activity | undefined> {
  const db = await getDb();
  const existing = await getActivity(id);
  if (!existing) return undefined;
  const updated: Activity = {
    ...existing,
    ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    ...(patch.description !== undefined ? { description: patch.description.trim() } : {}),
    ...(patch.date !== undefined ? { date: patch.date } : {}),
    ...(patch.startTime !== undefined ? { startTime: patch.startTime } : {}),
    ...(patch.endTime !== undefined ? { endTime: patch.endTime } : {}),
    ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
    ...(patch.label !== undefined ? { label: patch.label.trim() } : {}),
    ...(patch.recurrence !== undefined ? { recurrence: patch.recurrence } : {}),
    ...(patch.reminderMinutesBefore !== undefined
      ? { reminderMinutesBefore: patch.reminderMinutesBefore }
      : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    updatedAt: nowIso(),
  };
  db.run(
    `UPDATE activities SET
      title = ?, description = ?, date = ?, start_time = ?, end_time = ?, priority = ?, label = ?,
      recurrence = ?, reminder_minutes_before = ?, status = ?, notified_at = ?, updated_at = ?
     WHERE id = ?`,
    [
      updated.title,
      updated.description,
      updated.date,
      updated.startTime,
      updated.endTime,
      updated.priority,
      updated.label,
      updated.recurrence,
      updated.reminderMinutesBefore,
      updated.status,
      updated.notifiedAt,
      updated.updatedAt,
      updated.id,
    ],
  );
  await persistDb();
  return updated;
}

export async function deleteActivity(id: string): Promise<boolean> {
  const db = await getDb();
  const existing = await getActivity(id);
  if (!existing) return false;
  db.run(`DELETE FROM activities WHERE id = ?`, [id]);
  await persistDb();
  return true;
}

export async function setActivityStatus(id: string, status: ActivityStatus): Promise<Activity | undefined> {
  return updateActivity(id, { status });
}

export async function markNotified(id: string, notifiedAt: string): Promise<void> {
  const db = await getDb();
  db.run(`UPDATE activities SET notified_at = ?, updated_at = ? WHERE id = ?`, [
    notifiedAt,
    nowIso(),
    id,
  ]);
  await persistDb();
}

/**
 * Returns activities that occur on the given date, expanding simple recurrence.
 * Recurrence expansion is read-time (no duplicate rows).
 */
export async function listActivitiesForDate(date: string, filter?: ActivityFilter): Promise<Activity[]> {
  const all = await listActivities();
  return all
    .filter((a) => occursOnDate(a, date))
    .filter((a) => matchesFilter(a, filter));
}

export async function listActivitiesForWeek(dates: string[], filter?: ActivityFilter): Promise<Map<string, Activity[]>> {
  const all = await listActivities();
  const map = new Map<string, Activity[]>();
  for (const date of dates) {
    const items = all
      .filter((a) => occursOnDate(a, date))
      .filter((a) => matchesFilter(a, filter))
      .sort((a, b) => a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title));
    map.set(date, items);
  }
  return map;
}

function matchesFilter(a: Activity, filter?: ActivityFilter): boolean {
  if (!filter) return true;
  if (filter.status && filter.status !== 'all' && a.status !== filter.status) return false;
  if (filter.priority && filter.priority !== 'all' && a.priority !== filter.priority) return false;
  if (filter.label && !a.label.toLowerCase().includes(filter.label.toLowerCase())) return false;
  if (filter.query) {
    const q = filter.query.toLowerCase();
    const hay = `${a.title} ${a.label}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export async function listDistinctLabels(): Promise<string[]> {
  const db = await getDb();
  const rows = db.all<{ label: string }>(
    `SELECT DISTINCT label FROM activities WHERE label <> '' ORDER BY label ASC`,
  );
  return rows.map((r) => r.label);
}
