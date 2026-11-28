import { describe, it, expect } from 'vitest';
import { openStore, BackupSchema } from '../../src/server/persistence/index.js';
import { EvidenceEvent } from '../../src/shared/schemas.js';
import { computeEngagement } from '../../src/server/engagement/engine.js';

const answer = { type: 'interview-answer' as const, questionId: 'iq-git-001', area: 'git', band: 'junior', skills: ['git'], result: 'self-good' as const, attemptedBeforeReveal: true };
const mock = { type: 'mock-interview' as const, mockId: 'mock-x', band: 'junior', durationSec: 90, timedOut: false, questions: { answered: 2, correct: 1, total: 3 }, roundAttempted: true, verbal: { pointsChecked: 2, pointsTotal: 3 } };

describe('interview events in storage', () => {
  it('validates the new event types', () => {
    expect(EvidenceEvent.safeParse(answer).success).toBe(true);
    expect(EvidenceEvent.safeParse(mock).success).toBe(true);
    expect(EvidenceEvent.safeParse({ ...answer, result: 'maybe' }).success).toBe(false);
    expect(EvidenceEvent.safeParse({ ...mock, durationSec: -1 }).success).toBe(false);
  });
  it('survive a backup export and import round trip', () => {
    const a = openStore(':memory:');
    a.addEvent(answer, '2026-01-01T00:00:00Z');
    a.addEvent(mock, '2026-01-02T00:00:00Z');
    const exp = JSON.parse(JSON.stringify(a.exportBackup()));
    const b = openStore(':memory:');
    b.importBackup(BackupSchema.parse(exp));
    expect(b.listEvents().map((e) => [e.type, e.at])).toEqual([['interview-answer', '2026-01-01T00:00:00Z'], ['mock-interview', '2026-01-02T00:00:00Z']]);
    expect(b.listEvents()[0]).toMatchObject(answer);
    a.close();
    b.close();
  });
  it('old backups without interview events still import', () => {
    const old = { schemaVersion: 1, exportedAt: '2026-01-01T00:00:00Z', events: [{ at: '2026-01-01T00:00:00Z', event: { type: 'lesson-viewed', lessonId: 'l', language: 'js' } }], revisionFlags: [], settings: {} };
    const s = openStore(':memory:');
    s.importBackup(BackupSchema.parse(old));
    expect(s.listEvents()).toHaveLength(1);
    s.close();
  });
  it('give no XP, no streak and no progress data', () => {
    const s = openStore(':memory:');
    s.addEvent(answer);
    s.addEvent(mock);
    const e = computeEngagement({ events: s.listEvents(), mastery: [], lessons: [], exercises: [], achievements: [], now: new Date(), tzOffsetMinutes: 0 });
    expect(e.xp.total).toBe(0);
    expect(e.streak.current).toBe(0);
    expect(s.getProgress()).toEqual({ attempts: [], completedLessons: [], viewedLessons: [] });
    s.close();
  });
});
