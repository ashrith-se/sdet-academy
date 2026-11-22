import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { openStore, LATEST_SCHEMA_VERSION, BackupSchema, type Store } from '../../src/server/persistence/index.js';

const dirs: string[] = [];
const open: Store[] = [];
function tmp(): string {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'acad-store-'));
  dirs.push(d);
  return d;
}
afterEach(() => {
  while (open.length) open.pop()!.close();
  while (dirs.length) fs.rmSync(dirs.pop()!, { recursive: true, force: true });
});
const track = (s: Store) => (open.push(s), s);

const attempt = (over = {}) => ({
  type: 'attempt' as const,
  attempt: { exerciseId: 'ex1', language: 'js' as const, at: '2026-01-01T00:00:00Z', status: 'passed' as const, validated: true, hintsUsed: 0, durationMs: 5, ...over },
});

describe('sqlite store', () => {
  it('uses sqlite and creates parent directories', () => {
    const f = path.join(tmp(), 'a', 'b', 'academy.db');
    const s = track(openStore(f));
    expect(s.kind).toBe('sqlite');
    expect(s.schemaVersion()).toBe(LATEST_SCHEMA_VERSION);
    expect(fs.existsSync(f)).toBe(true);
  });

  it('survives close and reopen', () => {
    const f = path.join(tmp(), 'academy.db');
    const s = openStore(f);
    s.addEvent({ type: 'lesson-viewed', lessonId: 'l1', language: 'js' }, '2026-01-01T00:00:00.000Z');
    s.addEvent({ type: 'lesson-complete', lessonId: 'l1', language: 'js' });
    s.addEvent(attempt());
    s.setRevisionFlag('sk', 'ts', true);
    s.setSetting('theme', 'dark');
    s.close();
    const r = track(openStore(f));
    const p = r.getProgress();
    expect(p.viewedLessons).toEqual(['l1']);
    expect(p.completedLessons).toEqual([{ lessonId: 'l1', language: 'js' }]);
    expect(p.attempts).toHaveLength(1);
    expect(r.listEvents()[0]!.at).toBe('2026-01-01T00:00:00.000Z');
    expect(r.getRevisionFlags()).toEqual([{ skillId: 'sk', language: 'ts' }]);
    expect(r.getSetting('theme')).toBe('dark');
    r.setRevisionFlag('sk', 'ts', false);
    expect(r.getRevisionFlags()).toEqual([]);
  });

  it('migrates a v1 database in place preserving data', () => {
    const f = path.join(tmp(), 'old.db');
    const db = new DatabaseSync(f);
    db.exec(`
CREATE TABLE schema_version (version INTEGER NOT NULL);
INSERT INTO schema_version (version) VALUES (1);
CREATE TABLE events (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, type TEXT NOT NULL, payload TEXT NOT NULL);
CREATE TABLE revision_flags (skill_id TEXT NOT NULL, language TEXT NOT NULL, flagged_at TEXT NOT NULL, PRIMARY KEY (skill_id, language));
`);
    db.prepare('INSERT INTO events (at,type,payload) VALUES (?,?,?)').run(
      '2025-12-01T00:00:00.000Z',
      'lesson-viewed',
      JSON.stringify({ type: 'lesson-viewed', lessonId: 'old-lesson', language: 'shared' }),
    );
    db.prepare('INSERT INTO revision_flags VALUES (?,?,?)').run('skx', 'js', '2025-12-02T00:00:00Z');
    db.close();

    const s = track(openStore(f));
    expect(s.schemaVersion()).toBe(LATEST_SCHEMA_VERSION);
    expect(LATEST_SCHEMA_VERSION).toBeGreaterThan(1);
    expect(s.getProgress().viewedLessons).toEqual(['old-lesson']);
    expect(s.getRevisionFlags()).toEqual([{ skillId: 'skx', language: 'js' }]);
    s.setSetting('k', 'v'); // table added by migration v2
    expect(s.getSetting('k')).toBe('v');
    s.close();
    open.pop();
    // reopening an up-to-date db does not re-migrate or lose data
    const again = track(openStore(f));
    expect(again.getProgress().viewedLessons).toEqual(['old-lesson']);
  });

  it('refuses to open a database from a newer version', () => {
    const f = path.join(tmp(), 'new.db');
    const db = new DatabaseSync(f);
    db.exec('CREATE TABLE schema_version (version INTEGER NOT NULL); INSERT INTO schema_version VALUES (999);');
    db.close();
    expect(() => openStore(f)).toThrow(/newer/);
  });

  it('supports :memory:', () => {
    const s = track(openStore(':memory:'));
    s.addEvent(attempt());
    expect(s.getProgress().attempts).toHaveLength(1);
  });

  it('backup export/import round trip', () => {
    const a = track(openStore(':memory:'));
    a.addEvent({ type: 'lesson-viewed', lessonId: 'l1', language: 'ts' }, '2026-02-02T00:00:00.000Z');
    a.addEvent(attempt());
    a.addEvent({ type: 'quiz', quizId: 'q', scorePct: 90, skills: ['s'] });
    a.setRevisionFlag('s', 'js', true);
    a.setSetting('x', 'y');
    const exp = a.exportBackup();
    expect(BackupSchema.parse(JSON.parse(JSON.stringify(exp)))).toBeTruthy();
    const b = track(openStore(':memory:'));
    b.addEvent({ type: 'lesson-viewed', lessonId: 'will-be-replaced', language: 'js' });
    b.importBackup(exp);
    expect(b.listEvents().map((e) => ({ ...e, id: undefined }))).toEqual(a.listEvents().map((e) => ({ ...e, id: undefined })));
    expect(b.getRevisionFlags()).toEqual(a.getRevisionFlags());
    expect(b.getSetting('x')).toBe('y');
  });

  it('reset clears evidence and flags but keeps settings', () => {
    const s = track(openStore(':memory:'));
    s.addEvent(attempt());
    s.setRevisionFlag('s', 'js', true);
    s.setSetting('x', 'y');
    s.reset();
    expect(s.listEvents()).toEqual([]);
    expect(s.getRevisionFlags()).toEqual([]);
    expect(s.getSetting('x')).toBe('y');
  });
});

describe('json fallback store', () => {
  it('persists atomically across reopen and leaves no temp files', () => {
    const d = tmp();
    const f = path.join(d, 'sub', 'academy.json');
    const s = openStore(f, { forceJson: true });
    expect(s.kind).toBe('json');
    s.addEvent(attempt());
    s.addEvent({ type: 'lesson-complete', lessonId: 'l', language: 'shared' });
    s.setRevisionFlag('s', 'ts', true);
    s.close();
    expect(fs.readdirSync(path.join(d, 'sub'))).toEqual(['academy.json']);
    const r = openStore(f, { forceJson: true });
    expect(r.getProgress().attempts).toHaveLength(1);
    expect(r.getProgress().completedLessons).toHaveLength(1);
    expect(r.getRevisionFlags()).toEqual([{ skillId: 's', language: 'ts' }]);
    const exp = r.exportBackup();
    r.reset();
    expect(r.listEvents()).toEqual([]);
    r.importBackup(exp);
    expect(r.listEvents()).toHaveLength(2);
  });
});

describe('solution reveals', () => {
  it('are recorded, exported, imported, and reset (sqlite + json)', () => {
    for (const s of [track(openStore(':memory:')), openStore(':memory:', { forceJson: true })]) {
      s.recordEvent({ type: 'solution-revealed', exerciseId: 'ex1', language: 'ts' });
      expect(s.getSolutionReveals()).toHaveLength(1);
      const exp = s.exportBackup();
      expect(exp.solutionReveals).toHaveLength(1);
      s.reset();
      expect(s.getSolutionReveals()).toHaveLength(0);
      s.importBackup(BackupSchema.parse(JSON.parse(JSON.stringify(exp))));
      expect(s.getSolutionReveals()[0]!.exerciseId).toBe('ex1');
    }
  });
});
