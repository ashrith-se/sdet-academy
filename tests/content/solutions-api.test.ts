import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { startServer } from '../../src/server/index.js';

// Every exercise in every language must be able to reveal its reference solution through the real HTTP API.
// (A UI/API contract mismatch once made "Reveal solution" fail for all exercises and nothing caught it.)
const contentDir = path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content');
let server: Awaited<ReturnType<typeof startServer>>;
let tmp: string;
beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'academy-solutions-'));
  server = await startServer({ port: 0, practicePort: 0, contentDir, dataFile: path.join(tmp, 'a.db'), workspaceRoot: path.join(tmp, 'ws') });
});
afterAll(async () => {
  await server?.close();
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('solution reveal API', () => {
  it('returns the reference solution for every exercise and language, and refuses a missing language', async () => {
    const ids = fs.readdirSync(path.join(contentDir, 'exercises'));
    expect(ids.length).toBeGreaterThan(100);
    let checked = 0;
    for (const id of ids) {
      const def = JSON.parse(fs.readFileSync(path.join(contentDir, 'exercises', id, 'exercise.json'), 'utf8')) as { languages: string[] };
      for (const language of def.languages) {
        const r = await fetch(`${server.url}/api/exercises/${id}/solution`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ language }) });
        expect(r.status, `${id} [${language}]`).toBe(200);
        const body = (await r.json()) as { solution: string };
        expect(body.solution.length, `${id} [${language}] solution is empty`).toBeGreaterThan(10);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(300);
    const bad = await fetch(`${server.url}/api/exercises/${ids[0]}/solution`, { method: 'POST' });
    expect(bad.status).toBe(404); // the language must be stated: no silent default
  }, 120_000);
});
