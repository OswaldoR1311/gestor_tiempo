import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { loadSnapshot, saveSnapshot } from './indexedDbStorage';
import { migrations } from './migrations';

export interface SqlRunner {
  exec(sql: string): void;
  run(sql: string, params?: SqlValue[]): void;
  all<T>(sql: string, params?: SqlValue[]): T[];
  get<T>(sql: string, params?: SqlValue[]): T | undefined;
  export(): Uint8Array;
}

export type SqlValue = string | number | null | Uint8Array;

let sqlPromise: Promise<SqlJsStatic> | null = null;
let dbInstance: Database | null = null;
let initPromise: Promise<SqlRunner> | null = null;

async function getSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => sqlWasmUrl,
    });
  }
  return sqlPromise;
}

function ensureMigrationsTable(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);
}

function getAppliedVersions(db: Database): Set<number> {
  const res = db.exec('SELECT version FROM schema_migrations ORDER BY version ASC');
  const set = new Set<number>();
  const first = res[0];
  if (!first) return set;
  for (const row of first.values) {
    const v = row[0];
    if (typeof v === 'number') set.add(v);
  }
  return set;
}

function applyMigrations(db: Database): void {
  ensureMigrationsTable(db);
  const applied = getAppliedVersions(db);
  for (const m of migrations) {
    if (applied.has(m.version)) continue;
    db.run('BEGIN TRANSACTION;');
    try {
      db.run(m.sql);
      db.run('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?);', [
        m.version,
        m.name,
        new Date().toISOString(),
      ]);
      db.run('COMMIT;');
    } catch (err) {
      db.run('ROLLBACK;');
      throw err;
    }
  }
}

export async function getDb(): Promise<SqlRunner> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const SQL = await getSql();
    const snapshot = await loadSnapshot();
    const db = snapshot ? new SQL.Database(snapshot) : new SQL.Database();
    dbInstance = db;
    applyMigrations(db);
    // Persist initial state (ensures migrations are stored)
    await persistDb();
    return createRunner(db);
  })();
  return initPromise;
}

function createRunner(db: Database): SqlRunner {
  return {
    exec(sql: string) {
      db.run(sql);
    },
    run(sql: string, params: SqlValue[] = []) {
      db.run(sql, params);
    },
    all<T>(sql: string, params: SqlValue[] = []): T[] {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        const rows: T[] = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject() as T);
        }
        return rows;
      } finally {
        stmt.free();
      }
    },
    get<T>(sql: string, params: SqlValue[] = []): T | undefined {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        if (stmt.step()) {
          return stmt.getAsObject() as T;
        }
        return undefined;
      } finally {
        stmt.free();
      }
    },
    export() {
      return db.export();
    },
  };
}

export async function persistDb(): Promise<void> {
  if (!dbInstance) return;
  const data = dbInstance.export();
  await saveSnapshot(data);
}

/** For tests: reset singleton so a fresh DB can be created. */
export function _resetDbForTests(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
  initPromise = null;
  sqlPromise = null;
}
