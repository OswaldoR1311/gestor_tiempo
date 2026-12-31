// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import initSqlJs from 'sql.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { migrations } from '../db/migrations';
import type { SqlRunner, SqlValue } from '../db/sqlite';
import type { Activity, ActivityInput } from '../types';
import { occursOnDate } from '../utils/recurrence';

// We test the repository logic against an in-memory sql.js DB (no IndexedDB persistence)
// to keep tests deterministic and fast. This validates schema/migrations and CRUD/recurrence behavior.

function createTestRunner(): Promise<SqlRunner> {
  const require = createRequire(import.meta.url);
  const wasmPath = require.resolve('sql.js/dist/sql-wasm.wasm');
  const wasmBinary = readFileSync(wasmPath);

  return initSqlJs({ wasmBinary: wasmBinary.buffer.slice(wasmBinary.byteOffset, wasmBinary.byteOffset + wasmBinary.byteLength) as unknown as ArrayBuffer }).then((SQL) => {
    const db = new SQL.Database();
    db.run(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );
    `);
    for (const m of migrations) {
      db.run('BEGIN TRANSACTION;');
      db.run(m.sql);
      db.run('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?);', [m.version, m.name, new Date().toISOString()]);
      db.run('COMMIT;');
    }

    const runner: SqlRunner = {
      exec(sql: string) { db.run(sql); },
      run(sql: string, params: SqlValue[] = []) { db.run(sql, params); },
      all<T>(sql: string, params: SqlValue[] = []): T[] {
        const stmt = db.prepare(sql);
        try {
          stmt.bind(params);
          const rows: T[] = [];
          while (stmt.step()) rows.push(stmt.getAsObject() as T);
          return rows;
        } finally { stmt.free(); }
      },
      get<T>(sql: string, params: SqlValue[] = []): T | undefined {
        const stmt = db.prepare(sql);
        try {
          stmt.bind(params);
          if (stmt.step()) return stmt.getAsObject() as T;
          return undefined;
        } finally { stmt.free(); }
      },
      export() { return db.export(); },
    };
    return runner;
  });
}

// Minimal repo operations mirrored against a provided runner (so we don't couple tests to the singleton).
function rowToActivity(row: Record<string, unknown>): Activity {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    date: String(row.date),
    startTime: String(row.start_time),
    endTime: String(row.end_time),
    priority: row.priority as Activity['priority'],
    label: String(row.label),
    recurrence: row.recurrence as Activity['recurrence'],
    reminderMinutesBefore: (row.reminder_minutes_before as number | null) ?? null,
    status: row.status as Activity['status'],
    notifiedAt: (row.notified_at as string | null) ?? null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function insert(db: SqlRunner, input: ActivityInput & { id: string }): Activity {
  const now = new Date().toISOString();
  const a: Activity = {
    id: input.id,
    title: input.title,
    description: input.description,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    priority: input.priority,
    label: input.label,
    recurrence: input.recurrence,
    reminderMinutesBefore: input.reminderMinutesBefore,
    status: input.status,
    notifiedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  db.run(
    `INSERT INTO activities (id,title,description,date,start_time,end_time,priority,label,recurrence,reminder_minutes_before,status,notified_at,created_at,updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [a.id, a.title, a.description, a.date, a.startTime, a.endTime, a.priority, a.label, a.recurrence, a.reminderMinutesBefore, a.status, a.notifiedAt, a.createdAt, a.updatedAt],
  );
  return a;
}

function listAll(db: SqlRunner): Activity[] {
  return db.all<Record<string, unknown>>(`SELECT * FROM activities ORDER BY date ASC, start_time ASC`).map(rowToActivity);
}

function getById(db: SqlRunner, id: string): Activity | undefined {
  const row = db.get<Record<string, unknown>>(`SELECT * FROM activities WHERE id = ?`, [id]);
  return row ? rowToActivity(row) : undefined;
}

function updateStatus(db: SqlRunner, id: string, status: Activity['status']): void {
  db.run(`UPDATE activities SET status = ?, updated_at = ? WHERE id = ?`, [status, new Date().toISOString(), id]);
}

function updateTitle(db: SqlRunner, id: string, title: string): void {
  db.run(`UPDATE activities SET title = ?, updated_at = ? WHERE id = ?`, [title, new Date().toISOString(), id]);
}

function remove(db: SqlRunner, id: string): void {
  db.run(`DELETE FROM activities WHERE id = ?`, [id]);
}

describe('DB migrations', () => {
  let db: SqlRunner;
  beforeEach(async () => { db = await createTestRunner(); });

  it('applies v1 migration and creates activities table', () => {
    const tables = db.all<{ name: string }>(`SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`);
    const names = tables.map((t) => t.name);
    expect(names).toContain('activities');
    expect(names).toContain('schema_migrations');
  });

  it('records applied migration versions', () => {
    const rows = db.all<{ version: number; name: string }>(`SELECT version, name FROM schema_migrations`);
    expect(rows).toEqual([
      { version: 1, name: 'create_activities' },
      { version: 2, name: 'add_activity_description' },
    ]);
  });
});

describe('Activity CRUD (SQL repository layer)', () => {
  let db: SqlRunner;
  beforeEach(async () => { db = await createTestRunner(); });

  const base: ActivityInput & { id: string } = {
    id: 'a1',
    title: 'Planear semana',
    description: 'Definir prioridades',
    date: '2026-03-10',
    startTime: '09:00',
    endTime: '10:00',
    priority: 'high',
    label: 'Trabajo',
    recurrence: 'none',
    reminderMinutesBefore: 10,
    status: 'pending',
  };

  it('creates and reads an activity', () => {
    insert(db, base);
    const found = getById(db, 'a1');
    expect(found).toBeDefined();
    expect(found?.title).toBe('Planear semana');
    expect(found?.description).toBe('Definir prioridades');
    expect(found?.priority).toBe('high');
    expect(found?.reminderMinutesBefore).toBe(10);
    expect(found?.recurrence).toBe('none');
  });

  it('lists activities ordered by date/time', () => {
    insert(db, { ...base, id: 'b', date: '2026-03-11', startTime: '08:00', title: 'B' });
    insert(db, { ...base, id: 'a', date: '2026-03-10', startTime: '07:00', title: 'A' });
    insert(db, { ...base, id: 'c', date: '2026-03-10', startTime: '09:00', title: 'C' });
    const list = listAll(db);
    expect(list.map((x) => x.id)).toEqual(['a', 'c', 'b']);
  });

  it('updates status and title', () => {
    insert(db, base);
    updateStatus(db, 'a1', 'in_progress');
    updateTitle(db, 'a1', 'Planear semana (v2)');
    const found = getById(db, 'a1');
    expect(found?.status).toBe('in_progress');
    expect(found?.title).toBe('Planear semana (v2)');
  });

  it('deletes an activity', () => {
    insert(db, base);
    remove(db, 'a1');
    expect(getById(db, 'a1')).toBeUndefined();
    expect(listAll(db)).toHaveLength(0);
  });

  it('stores recurrence and nullable reminder', () => {
    insert(db, { ...base, id: 'r1', recurrence: 'daily', reminderMinutesBefore: null });
    const found = getById(db, 'r1');
    expect(found?.recurrence).toBe('daily');
    expect(found?.reminderMinutesBefore).toBeNull();
  });
});

describe('Recurrence expansion (read-time)', () => {
  it('none matches only its date', () => {
    const a = { date: '2026-03-10', recurrence: 'none' as const };
    expect(occursOnDate(a, '2026-03-10')).toBe(true);
    expect(occursOnDate(a, '2026-03-11')).toBe(false);
    expect(occursOnDate(a, '2026-03-09')).toBe(false);
  });

  it('daily matches every day from start date onward', () => {
    const a = { date: '2026-03-10', recurrence: 'daily' as const };
    expect(occursOnDate(a, '2026-03-09')).toBe(false);
    expect(occursOnDate(a, '2026-03-10')).toBe(true);
    expect(occursOnDate(a, '2026-03-11')).toBe(true);
    expect(occursOnDate(a, '2026-04-01')).toBe(true);
  });

  it('weekly matches same weekday from start date onward', () => {
    // 2026-03-10 is a Tuesday
    const a = { date: '2026-03-10', recurrence: 'weekly' as const };
    expect(occursOnDate(a, '2026-03-10')).toBe(true); // Tue
    expect(occursOnDate(a, '2026-03-11')).toBe(false); // Wed
    expect(occursOnDate(a, '2026-03-17')).toBe(true); // next Tue
    expect(occursOnDate(a, '2026-03-24')).toBe(true); // next Tue
    expect(occursOnDate(a, '2026-03-03')).toBe(false); // before start
  });
});
