import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRunner, type Runner } from '../../src/server/execution/index.js';
import { startPracticeApp } from '../../src/practice-app/index.js';

// Real runs of the fast Node mode (plain Node + node:test, no browser). Fast path for JS/TS fundamentals.
const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.resolve(here, '..', 'fixtures', 'exec-content');

let practice: Awaited<ReturnType<typeof startPracticeApp>>;
let wsRoot: string;
let runner: Runner;

beforeAll(async () => {
  practice = await startPracticeApp({ port: 0, host: '127.0.0.1' });
  wsRoot = await mkdtemp(path.join(tmpdir(), 'academy-node-mode-'));
  runner = createRunner({ contentDir, workspaceRoot: wsRoot, practiceBaseUrl: practice.url });
});
afterAll(async () => {
  await practice?.close();
  await rm(wsRoot, { recursive: true, force: true });
});

const ROBOT = `export async function checkLogin(base) {
  const post = (password) => fetch(base + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'user@example.test', password }) });
  if ((await post('Password123!')).status !== 200) return false;
  return (await post('wrong-password')).status === 401;
}`;

describe('node mode (fast fundamentals runner)', () => {
  it('passes a correct JS module, with per-test results, in well under a Playwright cold start', async () => {
    const r = await runner.run({ exerciseId: 'node-add', language: 'js', code: 'export const add = (a, b) => a + b;' });
    expect(r.status).toBe('passed');
    expect(r.exitCode).toBe(0);
    expect(r.validated).toBe(true);
    expect(r.tests.map((t) => t.title)).toEqual(['adds two numbers', 'handles negatives']);
    expect(r.durationMs).toBeLessThan(10_000);
  });

  it('fails a wrong module and shows the real assertion message', async () => {
    const r = await runner.run({ exerciseId: 'node-add', language: 'js', code: 'export const add = (a, b) => a - b;' });
    expect(r.status).toBe('failed');
    expect(r.exitCode).toBe(1);
    expect(r.validated).toBe(false);
    expect(r.tests.some((t) => t.status === 'failed' && /5|-1/.test(t.error ?? ''))).toBe(true);
  });

  it('reports an error (not a pass) when the learner module cannot be loaded', async () => {
    const r = await runner.run({ exerciseId: 'node-add', language: 'js', code: 'export const add = (a, b => a + b;' });
    expect(r.status).not.toBe('passed');
    expect(r.validated).toBe(false);
  });

  it('runs TypeScript (type stripping) and surfaces strict compiler errors separately', async () => {
    const ok = await runner.run({ exerciseId: 'node-add', language: 'ts', code: 'export const add = (a: number, b: number): number => a + b;' });
    expect(ok.status).toBe('passed');
    expect(ok.typeErrors).toEqual([]);
    expect(ok.validated).toBe(true);

    const typed = await runner.run({ exerciseId: 'node-add', language: 'ts', code: 'export const add = (a, b) => a + b;' });
    expect(typed.status).toBe('passed'); // it runs...
    expect(typed.typeErrors.length).toBeGreaterThan(0); // ...but strict mode complains about implicit any
    expect(typed.validated).toBe(false); // so it does not count as validated
  });

  it('kills a hanging module at the timeout and reports timeout', async () => {
    const r = await runner.run({ exerciseId: 'node-hang', language: 'js', code: 'while (true) {}' });
    expect(r.status).toBe('timeout');
    expect(r.exitCode).toBeNull();
    expect(r.validated).toBe(false);
  }, 30_000);

  it('validates a test robot against the real practice app AND catches the planted bug', async () => {
    const good = await runner.run({ exerciseId: 'node-robot', language: 'js', code: ROBOT });
    expect(good.status).toBe('passed');
    expect(good.mutantsCaught).toEqual([{ mutant: 'login-accepts-any-password', caught: true }]);
    expect(good.validated).toBe(true);

    // A robot that never checks the bad password passes on the healthy app but misses the bug: not validated.
    const weak = await runner.run({
      exerciseId: 'node-robot',
      language: 'js',
      code: `export async function checkLogin(base) { return true; }`,
    });
    expect(weak.status).toBe('passed');
    expect(weak.mutantsCaught[0]?.caught).toBe(false);
    expect(weak.validated).toBe(false);
  }, 60_000);

  it('cleans up every workspace', async () => {
    expect(await readdir(wsRoot)).toEqual([]);
  });
});
