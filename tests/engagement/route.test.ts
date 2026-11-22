import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import express from 'express';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { openStore, type Store } from '../../src/server/persistence/index.js';
import { engagementRouter } from '../../src/server/routes/engagement.js';
import { EngagementSummary, type AchievementDef } from '../../src/shared/engagement.js';
import type { ExerciseDef, LessonMeta, Skill } from '../../src/shared/schemas.js';

let store: Store;
let server: Server;
let base: string;

const skills: Skill[] = [{ id: 'loc', name: 'Locators', category: 'c', language: 'js' }];
const lessons: LessonMeta[] = [
  { id: 'l1', title: 'L1', stage: 0, section: 's', languages: ['js'], prerequisites: [], skills: ['loc'], minutes: 5, depth: 'hands-on', exerciseIds: ['c1'] },
];
const exercises: ExerciseDef[] = [
  { id: 'c1', title: 'C1', kind: 'challenge', lessonId: 'l1', languages: ['js'], instructions: '', skills: ['loc'], hints: [], learnerFile: {}, mutants: ['m'], timeoutMs: 1000, mode: 'node' },
];
const achievements: AchievementDef[] = [{ id: 'first', title: 'First', description: 'd', tier: 'bronze', criteria: { type: 'validatedAttempts', min: 1 } }];

beforeEach(async () => {
  store = openStore(':memory:');
  const app = express();
  app.use('/api', engagementRouter({ store, getSkills: () => skills, getLessons: () => lessons, getExercises: () => exercises, getAchievements: () => achievements }));
  await new Promise<void>((res) => {
    server = app.listen(0, '127.0.0.1', () => res());
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});
afterEach(async () => {
  await new Promise<void>((res) => server.close(() => res()));
  store.close();
});

describe('GET /api/engagement', () => {
  it('returns a zeroed, schema-valid summary for an empty history', async () => {
    const r = await fetch(`${base}/engagement?tz=0`);
    expect(r.status).toBe(200);
    const s = EngagementSummary.parse(await r.json());
    expect(s.xp.total).toBe(0);
    expect(s.streak.current).toBe(0);
    expect(s.achievements[0]).toMatchObject({ id: 'first', earned: false });
  });
  it('reflects real stored evidence', async () => {
    store.addEvent({ type: 'attempt', attempt: { exerciseId: 'c1', language: 'js', at: new Date().toISOString(), status: 'passed', validated: true, hintsUsed: 0, durationMs: 1 } });
    const s = EngagementSummary.parse(await (await fetch(`${base}/engagement?tz=120`)).json());
    expect(s.xp.total).toBe(40); // challenge 30 + hint-free 10
    expect(s.achievements[0]!.earned).toBe(true);
    expect(s.streak.current).toBe(1);
    expect(s.stats.mutantsCaught).toBe(1);
  });
  it('views alone give nothing', async () => {
    store.addEvent({ type: 'lesson-viewed', lessonId: 'l1', language: 'js' });
    const s = EngagementSummary.parse(await (await fetch(`${base}/engagement`)).json());
    expect(s.xp.total).toBe(0);
    expect(s.streak.current).toBe(0);
  });
  it('rejects a malformed tz', async () => {
    expect((await fetch(`${base}/engagement?tz=abc`)).status).toBe(400);
    expect((await fetch(`${base}/engagement?tz=99999`)).status).toBe(400);
  });
});
