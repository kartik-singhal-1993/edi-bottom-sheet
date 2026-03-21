PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS team_members (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    name   TEXT NOT NULL UNIQUE,
    color  TEXT NOT NULL DEFAULT '#4A90D9'
);

CREATE TABLE IF NOT EXISTS chores (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    title            TEXT NOT NULL,
    notes            TEXT,
    priority         TEXT NOT NULL DEFAULT 'Medium'
                         CHECK(priority IN ('High', 'Medium', 'Low')),
    assignee_id      INTEGER REFERENCES team_members(id) ON DELETE SET NULL,
    start_date       TEXT NOT NULL,
    end_date         TEXT,
    recurrence_type  TEXT NOT NULL DEFAULT 'none'
                         CHECK(recurrence_type IN ('none', 'daily', 'weekly')),
    recurrence_days  TEXT,
    created_at       TEXT NOT NULL DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS chore_completions (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    chore_id        INTEGER NOT NULL REFERENCES chores(id) ON DELETE CASCADE,
    occurrence_date TEXT NOT NULL,
    completed_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(chore_id, occurrence_date)
);

CREATE INDEX IF NOT EXISTS idx_chores_assignee   ON chores(assignee_id);
CREATE INDEX IF NOT EXISTS idx_completions_chore ON chore_completions(chore_id);
