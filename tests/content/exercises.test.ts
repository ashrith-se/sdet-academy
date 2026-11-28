import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadContent } from '../../src/server/content/loader.js';
import { createRunner } from '../../src/server/execution/index.js';
import { startPracticeApp } from '../../src/practice-app/index.js';

// Real runs through the real runner against the real practice app. Slow by design.
const contentDir = path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content');
const content = loadContent(contentDir); // throws on any broken reference
let practice: Awaited<ReturnType<typeof startPracticeApp>>;
let ws: string;
let runner: ReturnType<typeof createRunner>;

beforeAll(async () => {
  practice = await startPracticeApp({ port: 0, host: '127.0.0.1' });
  ws = fs.mkdtempSync(path.join(os.tmpdir(), 'academy-content-'));
  runner = createRunner({ contentDir, workspaceRoot: ws, practiceBaseUrl: practice.url });
});
afterAll(async () => {
  await practice?.close();
  fs.rmSync(ws, { recursive: true, force: true });
});

describe('content integrity', () => {
  it('loads and cross-validates (prereqs, skills, exercises, files)', () => {
    expect(content.curriculum.lessons.length).toBeGreaterThan(0);
  });

  // Optional filters for very long runs (nothing is relaxed): ACADEMY_EXERCISE_MODE=node|playwright, ACADEMY_EXERCISE_SHARD=<index>/<count> (index 0-based).
  const modeFilter = process.env.ACADEMY_EXERCISE_MODE;
  const [shardIndex, shardCount] = (process.env.ACADEMY_EXERCISE_SHARD ?? '0/1').split('/').map(Number) as [number, number];
  for (const [exIndex, ex] of content.exercises.entries()) {
    if (modeFilter && ex.mode !== modeFilter) continue;
    if (exIndex % shardCount !== shardIndex) continue;
    for (const lang of ex.languages) {
      it(`${ex.id} [${lang}]: reference solution is validated`, async () => {
        const code = content.solution(ex.id, lang)!;
        const r = await runner.run({ exerciseId: ex.id, language: lang, code });
        expect(r.status, r.stdout + r.stderr).toBe('passed');
        expect(r.typeErrors).toEqual([]);
        expect(r.mutantsCaught.every((m) => m.caught)).toBe(true);
        expect(r.validated).toBe(true);
      });

      it(`${ex.id} [${lang}]: starter is NOT validated`, async () => {
        const code = content.starter(ex.id, lang)!;
        const r = await runner.run({ exerciseId: ex.id, language: lang, code });
        expect(r.validated).toBe(false);
      });
    }
  }
});
