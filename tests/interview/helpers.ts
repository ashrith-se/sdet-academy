import path from 'node:path';
import express from 'express';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';
import { loadInterview, loadLibrary } from '../../src/server/content/interview.js';
import { interviewRouter, libraryRouter, readinessRouter } from '../../src/server/routes/interview.js';
import { openStore, type Store } from '../../src/server/persistence/index.js';
import type { LessonMeta } from '../../src/shared/schemas.js';

export const FIXTURE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'interview');
export const KNOWN = { skills: new Set(['javascript', 'typescript']), lessons: new Set(['iv-fixture-round']), exercises: new Set<string>() };

export const roundLesson: LessonMeta = {
  id: 'iv-fixture-round', title: 'Fixture round', stage: 23, section: 'interview-centre', languages: ['js'], prerequisites: [], skills: ['javascript'], minutes: 10, depth: 'hands-on', exerciseIds: ['iv-fixture-ex'],
};

export type Harness = { base: string; store: Store; close(): Promise<void>; setNow(d: Date): void };

export async function startHarness(): Promise<Harness> {
  const store = openStore(':memory:');
  const interview = loadInterview(FIXTURE, KNOWN);
  const library = loadLibrary(FIXTURE);
  let now = new Date();
  const app = express();
  app.use('/api', interviewRouter({ store, getQuestions: () => interview.questions, getMocks: () => interview.mocks, getLessons: () => [roundLesson], now: () => now }));
  app.use('/api', readinessRouter({ compute: () => ({ ok: true }) }));
  app.use('/api', libraryRouter({ getLibrary: () => library }));
  const server: Server = await new Promise((res) => {
    const s = app.listen(0, '127.0.0.1', () => res(s));
  });
  return {
    base: `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`,
    store,
    setNow: (d) => { now = d; },
    close: async () => {
      await new Promise<void>((res) => server.close(() => res()));
      store.close();
    },
  };
}

export const post = (url: string, body: unknown) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
