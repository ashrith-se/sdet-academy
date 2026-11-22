import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import express from 'express';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { openStore, type Store } from '../../src/server/persistence/index.js';
import { progressRouter } from '../../src/server/routes/progress.js';
import type { ExerciseDef, LessonMeta, Skill } from '../../src/shared/schemas.js';

let store: Store;
let server: Server;
let base: string;

const skills: Skill[] = [
  { id: 'loc', name: 'Loc', category: 'c', language: 'js' },
  { id: 'loc', name: 'Loc', category: 'c', language: 'ts' },
];
const lessons: LessonMeta[] = [
  { id: 'l1', title: 'L1', stage: 0, section: 's', languages: ['js', 'ts'], prerequisites: [], skills: ['loc'], minutes: 5, depth: 'hands-on', exerciseIds: ['c1'] },
];
const exercises: ExerciseDef[] = [
  { id: 'c1', title: 'C1', kind: 'challenge', lessonId: 'l1', languages: ['js', 'ts'], instructions: '', skills: ['loc'], hints: [], learnerFile: {}, mutants: [], timeoutMs: 1000, mode: 'playwright' },
];

beforeEach(async () => {
  store = openStore(':memory:');
  const app = express();
  app.use('/api', progressRouter({ store, getSkills: () => skills, getLessons: () => lessons, getExercises: () => exercises }));
  await new Promise<void>((res) => { server = app.listen(0, '127.0.0.1', () => res()); });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});
afterEach(async () => {
  await new Promise<void>((res) => server.close(() => res()));
  store.close();
});

const post = (p: string, body: unknown, raw = false) =>
  fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: raw ? (body as string) : JSON.stringify(body) });
const attemptEv = (language: 'js' | 'ts') => ({
  type: 'attempt', attempt: { exerciseId: 'c1', language, at: new Date().toISOString(), status: 'passed', validated: true, hintsUsed: 0, durationMs: 3 },
});

describe('progress router', () => {
  it('records events and returns progress', async () => {
    expect((await post('/progress/event', { type: 'lesson-viewed', lessonId: 'l1', language: 'js' })).status).toBe(204);
    expect((await post('/progress/event', { type: 'lesson-complete', lessonId: 'l1', language: 'js' })).status).toBe(204);
    expect((await post('/progress/event', attemptEv('js'))).status).toBe(204);
    const p = await (await fetch(base + '/progress')).json();
    expect(p.viewedLessons).toEqual(['l1']);
    expect(p.completedLessons).toEqual([{ lessonId: 'l1', language: 'js' }]);
    expect(p.attempts).toHaveLength(1);
  });

  it('rejects invalid events and malformed JSON with 400', async () => {
    expect((await post('/progress/event', { type: 'nope' })).status).toBe(400);
    expect((await post('/progress/event', { type: 'quiz', quizId: 'q', scorePct: 140, skills: [] })).status).toBe(400);
    const bad = await post('/progress/event', '{not json', true);
    expect(bad.status).toBe(400);
    expect((await bad.json()).error).toMatch(/JSON/);
  });

  it('computes per-language mastery', async () => {
    await post('/progress/event', attemptEv('js'));
    const m = (await (await fetch(base + '/mastery')).json()) as { skillId: string; language: string; state: string; reason: string }[];
    expect(m.find((s) => s.language === 'js')!.state).toBe('competent');
    expect(m.find((s) => s.language === 'ts')!.state).toBe('not-started');
  });

  it('sets and clears manual revision flags; validates body', async () => {
    expect((await post('/mastery/revision', { skillId: 'loc', language: 'ts', flag: true })).status).toBe(204);
    let m = (await (await fetch(base + '/mastery')).json()) as { language: string; revisionFlag: boolean }[];
    expect(m.find((s) => s.language === 'ts')!.revisionFlag).toBe(true);
    expect(m.find((s) => s.language === 'js')!.revisionFlag).toBe(false);
    await post('/mastery/revision', { skillId: 'loc', language: 'ts', flag: false });
    m = (await (await fetch(base + '/mastery')).json()) as typeof m;
    expect(m.find((s) => s.language === 'ts')!.revisionFlag).toBe(false);
    expect((await post('/mastery/revision', { skillId: 'loc', language: 'py', flag: true })).status).toBe(400);
    expect((await post('/mastery/revision', {})).status).toBe(400);
  });

  it('backup export/import round trip requires confirm and valid payload', async () => {
    await post('/progress/event', attemptEv('js'));
    await post('/mastery/revision', { skillId: 'loc', language: 'js', flag: true });
    const exp = await (await fetch(base + '/backup')).json();
    expect(exp.schemaVersion).toBe(1);

    await post('/progress/reset', { confirm: true });
    expect((await (await fetch(base + '/progress')).json()).attempts).toHaveLength(0);

    expect((await post('/backup', { backup: exp })).status).toBe(400); // no confirm
    expect((await post('/backup', { confirm: true, backup: { schemaVersion: 1, events: 'x' } })).status).toBe(400);
    expect((await post('/backup', { confirm: true, backup: { ...exp, schemaVersion: 99 } })).status).toBe(400);
    expect((await (await fetch(base + '/progress')).json()).attempts).toHaveLength(0); // nothing imported

    const ok = await post('/backup', { confirm: true, backup: exp });
    expect(ok.status).toBe(200);
    const p = await (await fetch(base + '/progress')).json();
    expect(p.attempts).toHaveLength(1);
    expect(store.getRevisionFlags()).toEqual([{ skillId: 'loc', language: 'js' }]);
    const exp2 = await (await fetch(base + '/backup')).json();
    expect(exp2.events).toEqual(exp.events);
  });

  it('reset requires confirm:true', async () => {
    await post('/progress/event', attemptEv('js'));
    expect((await post('/progress/reset', {})).status).toBe(400);
    expect((await post('/progress/reset', { confirm: 'yes' })).status).toBe(400);
    expect((await fetch(base + '/progress/reset', { method: 'POST' })).status).toBe(400);
    expect(store.listEvents()).toHaveLength(1);
    expect((await post('/progress/reset', { confirm: true })).status).toBe(204);
    expect(store.listEvents()).toHaveLength(0);
  });
});
