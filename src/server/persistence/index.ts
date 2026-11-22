import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { EvidenceEvent, Language, SkillLanguage } from '../../shared/schemas.js';
import type { AttemptRecord } from '../../shared/schemas.js';

export type StoredEvent = EvidenceEvent & { at: string; id?: number };

export type RevisionFlag = { skillId: string; language: SkillLanguage };

export type Progress = {
  attempts: AttemptRecord[];
  completedLessons: { lessonId: string; language: SkillLanguage }[];
  viewedLessons: string[];
};

export const BACKUP_FORMAT_VERSION = 1;
export const BackupSchema = z.object({
  schemaVersion: z.literal(BACKUP_FORMAT_VERSION),
  exportedAt: z.string(),
  events: z.array(z.object({ at: z.string(), event: EvidenceEvent })),
  revisionFlags: z.array(z.object({ skillId: z.string(), language: SkillLanguage })),
  settings: z.record(z.string(), z.string()),
  solutionReveals: z.array(z.object({ at: z.string(), exerciseId: z.string(), language: Language })).default([]),
});
export type SolutionReveal = { at: string; exerciseId: string; language: Language };
export type Backup = z.infer<typeof BackupSchema>;

export interface Store {
  readonly kind: 'sqlite' | 'json';
  schemaVersion(): number;
  addEvent(ev: EvidenceEvent, at?: Date | string): StoredEvent;
  listEvents(): StoredEvent[];
  getProgress(): Progress;
  getRevisionFlags(): RevisionFlag[];
  setRevisionFlag(skillId: string, language: SkillLanguage, flag: boolean): void;
  /** Record that a learner revealed a solution (not mastery evidence; kept for transparency). */
  recordEvent(ev: { type: 'solution-revealed'; exerciseId: string; language: Language }): void;
  getSolutionReveals(): SolutionReveal[];
  getSetting(key: string): string | undefined;
  setSetting(key: string, value: string): void;
  exportBackup(): Backup;
  /** Replaces ALL learner data with the backup contents (caller must have confirmed). */
  importBackup(b: Backup): void;
  /** Deletes learner evidence + revision flags (settings kept). Caller must have confirmed. */
  reset(): void;
  close(): void;
}

/* ---------- migrations (append-only; never drop learner data) ---------- */
export const MIGRATIONS: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  type TEXT NOT NULL,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS revision_flags (
  skill_id TEXT NOT NULL,
  language TEXT NOT NULL,
  flagged_at TEXT NOT NULL,
  PRIMARY KEY (skill_id, language)
);`,
  },
  {
    version: 2,
    sql: `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);`,
  },
  {
    version: 3,
    sql: `
CREATE TABLE IF NOT EXISTS solution_reveals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  language TEXT NOT NULL
);`,
  },
];
export const LATEST_SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1]!.version;

function iso(at?: Date | string): string {
  if (typeof at === 'string') return at;
  return (at ?? new Date()).toISOString();
}

export function deriveProgress(events: StoredEvent[]): Progress {
  const attempts: AttemptRecord[] = [];
  const completed = new Map<string, { lessonId: string; language: SkillLanguage }>();
  const viewed = new Set<string>();
  for (const e of events) {
    if (e.type === 'attempt') attempts.push(e.attempt);
    else if (e.type === 'lesson-viewed') viewed.add(e.lessonId);
    else if (e.type === 'lesson-complete') {
      viewed.add(e.lessonId);
      completed.set(`${e.lessonId}|${e.language}`, { lessonId: e.lessonId, language: e.language });
    }
  }
  return { attempts, completedLessons: [...completed.values()], viewedLessons: [...viewed] };
}

function buildBackup(
  events: StoredEvent[],
  flags: RevisionFlag[],
  settings: Record<string, string>,
  solutionReveals: SolutionReveal[],
): Backup {
  return {
    schemaVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    events: events.map((e) => {
      const { at, id: _id, ...rest } = e;
      return { at, event: rest as EvidenceEvent };
    }),
    revisionFlags: flags,
    settings,
    solutionReveals,
  };
}

/* ---------- SQLite store ---------- */
type Db = import('node:sqlite').DatabaseSync;

function openSqlite(filePath: string): Store {
  const require = createRequire(import.meta.url);
  const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
  if (filePath !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
  const db: Db = new DatabaseSync(filePath);
  db.exec('CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL);');
  const cur = () => (db.prepare('SELECT MAX(version) AS v FROM schema_version').get() as { v: number | null }).v ?? 0;
  const current = cur();
  if (current > LATEST_SCHEMA_VERSION) {
    db.close();
    throw new Error(`Database schema v${current} is newer than supported v${LATEST_SCHEMA_VERSION}; refusing to open.`);
  }
  for (const m of MIGRATIONS) {
    if (m.version <= current) continue;
    db.exec('BEGIN');
    try {
      db.exec(m.sql);
      db.prepare('INSERT INTO schema_version (version) VALUES (?)').run(m.version);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  const tx = <T>(fn: () => T): T => {
    db.exec('BEGIN');
    try {
      const r = fn();
      db.exec('COMMIT');
      return r;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };
  const insertEvent = (ev: EvidenceEvent, at: string): number => {
    const r = db.prepare('INSERT INTO events (at, type, payload) VALUES (?, ?, ?)').run(at, ev.type, JSON.stringify(ev));
    return Number(r.lastInsertRowid);
  };
  const listEvents = (): StoredEvent[] =>
    (db.prepare('SELECT id, at, payload FROM events ORDER BY id').all() as { id: number; at: string; payload: string }[]).map(
      (r) => ({ ...(JSON.parse(r.payload) as EvidenceEvent), at: r.at, id: r.id }),
    );
  const flags = (): RevisionFlag[] =>
    (
      db.prepare('SELECT skill_id, language FROM revision_flags ORDER BY skill_id, language').all() as {
        skill_id: string;
        language: string;
      }[]
    ).map((r) => ({ skillId: r.skill_id, language: r.language as SkillLanguage }));
  const settings = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const r of db.prepare('SELECT key, value FROM settings ORDER BY key').all() as { key: string; value: string }[])
      out[r.key] = r.value;
    return out;
  };
  const reveals = (): SolutionReveal[] =>
    (
      db.prepare('SELECT at, exercise_id, language FROM solution_reveals ORDER BY id').all() as {
        at: string;
        exercise_id: string;
        language: string;
      }[]
    ).map((r) => ({ at: r.at, exerciseId: r.exercise_id, language: r.language as Language }));
  const putReveal = db.prepare('INSERT INTO solution_reveals (at, exercise_id, language) VALUES (?, ?, ?)');
  const putFlag = db.prepare('INSERT OR REPLACE INTO revision_flags (skill_id, language, flagged_at) VALUES (?, ?, ?)');

  return {
    kind: 'sqlite',
    schemaVersion: cur,
    addEvent(ev, at) {
      const when = iso(at);
      const id = insertEvent(ev, when);
      return { ...ev, at: when, id };
    },
    listEvents,
    getProgress: () => deriveProgress(listEvents()),
    getRevisionFlags: flags,
    setRevisionFlag(skillId, language, flag) {
      if (flag) putFlag.run(skillId, language, new Date().toISOString());
      else db.prepare('DELETE FROM revision_flags WHERE skill_id = ? AND language = ?').run(skillId, language);
    },
    recordEvent(ev) {
      putReveal.run(new Date().toISOString(), ev.exerciseId, ev.language);
    },
    getSolutionReveals: reveals,
    getSetting(key) {
      const r = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
      return r?.value;
    },
    setSetting(key, value) {
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
    },
    exportBackup: () => buildBackup(listEvents(), flags(), settings(), reveals()),
    importBackup(b) {
      tx(() => {
        db.exec('DELETE FROM events; DELETE FROM revision_flags; DELETE FROM settings; DELETE FROM solution_reveals;');
        for (const e of b.events) insertEvent(e.event, e.at);
        for (const f of b.revisionFlags) putFlag.run(f.skillId, f.language, b.exportedAt);
        for (const r of b.solutionReveals) putReveal.run(r.at, r.exerciseId, r.language);
        for (const [k, v] of Object.entries(b.settings))
          db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(k, v);
      });
    },
    reset() {
      tx(() => db.exec('DELETE FROM events; DELETE FROM revision_flags; DELETE FROM solution_reveals;'));
    },
    close() {
      db.close();
    },
  };
}

/* ---------- Atomic JSON-file fallback store ---------- */
type JsonState = {
  schemaVersion: number;
  nextId: number;
  events: { id: number; at: string; event: EvidenceEvent }[];
  revisionFlags: RevisionFlag[];
  settings: Record<string, string>;
  solutionReveals: SolutionReveal[];
};

function openJson(filePath: string): Store {
  const memory = filePath === ':memory:';
  let state: JsonState = { schemaVersion: LATEST_SCHEMA_VERSION, nextId: 1, events: [], revisionFlags: [], settings: {}, solutionReveals: [] };
  if (!memory) {
    fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
    if (fs.existsSync(filePath)) {
      const loaded = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<JsonState>;
      state = { ...state, ...loaded, schemaVersion: LATEST_SCHEMA_VERSION };
    }
  }
  const save = () => {
    if (memory) return;
    const tmp = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state));
    // On Windows an antivirus scan or indexer can briefly lock the target, making rename fail with EPERM/EBUSY.
    // The write is still atomic: retry the rename a few times, and only then fail loudly (never drop data silently).
    let lastErr: unknown;
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        fs.renameSync(tmp, filePath);
        return;
      } catch (e) {
        lastErr = e;
        const code = (e as NodeJS.ErrnoException).code;
        if (code !== 'EPERM' && code !== 'EBUSY' && code !== 'EACCES') break;
        const until = Date.now() + 25 * (attempt + 1);
        while (Date.now() < until) { /* brief synchronous back-off */ }
      }
    }
    try { fs.rmSync(tmp, { force: true }); } catch { /* best effort */ }
    throw lastErr;
  };
  const list = (): StoredEvent[] => state.events.map((r) => ({ ...r.event, at: r.at, id: r.id }));
  return {
    kind: 'json',
    schemaVersion: () => state.schemaVersion,
    addEvent(ev, at) {
      const when = iso(at);
      const id = state.nextId++;
      state.events.push({ id, at: when, event: ev });
      save();
      return { ...ev, at: when, id };
    },
    listEvents: list,
    getProgress: () => deriveProgress(list()),
    getRevisionFlags: () => state.revisionFlags.map((f) => ({ ...f })),
    setRevisionFlag(skillId, language, flag) {
      state.revisionFlags = state.revisionFlags.filter((f) => !(f.skillId === skillId && f.language === language));
      if (flag) state.revisionFlags.push({ skillId, language });
      save();
    },
    recordEvent(ev) {
      state.solutionReveals.push({ at: new Date().toISOString(), exerciseId: ev.exerciseId, language: ev.language });
      save();
    },
    getSolutionReveals: () => state.solutionReveals.map((r) => ({ ...r })),
    getSetting: (k) => state.settings[k],
    setSetting(k, v) {
      state.settings[k] = v;
      save();
    },
    exportBackup: () => buildBackup(list(), state.revisionFlags.map((f) => ({ ...f })), { ...state.settings }, state.solutionReveals.map((r) => ({ ...r }))),
    importBackup(b) {
      state.events = [];
      state.nextId = 1;
      for (const e of b.events) state.events.push({ id: state.nextId++, at: e.at, event: e.event });
      state.revisionFlags = b.revisionFlags.map((f) => ({ ...f }));
      state.settings = { ...b.settings };
      state.solutionReveals = b.solutionReveals.map((r) => ({ ...r }));
      save();
    },
    reset() {
      state.events = [];
      state.revisionFlags = [];
      state.solutionReveals = [];
      save();
    },
    close() {},
  };
}

export function openStore(filePath: string, opts: { forceJson?: boolean } = {}): Store {
  if (!opts.forceJson) {
    try {
      return openSqlite(filePath);
    } catch (e) {
      const code = (e as { code?: string }).code;
      // Only fall back if the sqlite module itself is unavailable; real DB errors must surface.
      if (code !== 'ERR_UNKNOWN_BUILTIN_MODULE' && code !== 'MODULE_NOT_FOUND') throw e;
    }
  }
  return openJson(filePath);
}
