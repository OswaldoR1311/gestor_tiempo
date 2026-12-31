export interface Migration {
  version: number;
  name: string;
  sql: string;
}

/**
 * Migraciones SQL versionadas.
 * v1: tabla de actividades con campos del alcance MVP.
 * - recurrence: 'none' | 'daily' | 'weekly' (recurrencia simple v1)
 * - status: 'pending' | 'in_progress' | 'completed'
 * - priority: 'low' | 'medium' | 'high'
 */
export const migrations: Migration[] = [
  {
    version: 1,
    name: 'create_activities',
    sql: `
      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,              -- YYYY-MM-DD
        start_time TEXT NOT NULL,        -- HH:mm
        end_time TEXT NOT NULL,          -- HH:mm
        priority TEXT NOT NULL CHECK (priority IN ('low','medium','high')),
        label TEXT NOT NULL DEFAULT '',
        recurrence TEXT NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none','daily','weekly')),
        reminder_minutes_before INTEGER NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed')),
        notified_at TEXT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_activities_date ON activities(date);
      CREATE INDEX IF NOT EXISTS idx_activities_status ON activities(status);
      CREATE INDEX IF NOT EXISTS idx_activities_date_start ON activities(date, start_time);
    `,
  },
  {
    version: 2,
    name: 'add_activity_description',
    sql: `
      ALTER TABLE activities ADD COLUMN description TEXT NOT NULL DEFAULT '';
    `,
  },
];
