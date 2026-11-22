import { createServer, type Server } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRunner, ExecError, type Runner } from '../../src/server/execution/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.resolve(here, '..', 'fixtures', 'exec-content');
const repoNodeModules = path.resolve(here, '..', '..', 'node_modules');

let server: Server;
let baseUrl: string;
let wsRoot: string;
let runner: Runner;
const pids: number[] = [];

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    if (url.pathname === '/pid') {
      pids.push(Number(url.searchParams.get('pid')));
      res.end('ok');
      return;
    }
    if (url.pathname === '/health') {
      res.end('ok');
      return;
    }
    const mutant = req.headers['x-mutant'];
    res.setHeader('content-type', 'text/html');
    res.end(mutant === 'no-hello' ? '<h1>Bye</h1>' : '<h1>Hello</h1>');
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('no port');
  baseUrl = `http://127.0.0.1:${addr.port}`;
  wsRoot = await mkdtemp(path.join(tmpdir(), 'exec-ws-'));
  runner = createRunner({ contentDir, workspaceRoot: wsRoot, practiceBaseUrl: baseUrl });
});

afterAll(async () => {
  await new Promise((r) => server.close(r));
  await rm(wsRoot, { recursive: true, force: true });
});

const passingJs = `import { test, expect } from '@playwright/test';
test('shows hello', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Hello');
});
`;

describe('runner', () => {
  it('reports availability honestly', () => {
    expect(runner.availability()).toEqual({ ok: true });
    const bad = createRunner({ contentDir, workspaceRoot: wsRoot, practiceBaseUrl: 'not a url' });
    expect(bad.availability().ok).toBe(false);
  });

  it('passing JS run is validated, catches the mutant, runs hidden spec, cleans workspace', async () => {
    const res = await runner.run({ exerciseId: 'pass-js', language: 'js', code: passingJs });
    expect(res.status).toBe('passed');
    expect(res.exitCode).toBe(0);
    expect(res.tests).toHaveLength(1);
    expect(res.tests[0]!.status).toBe('passed');
    expect(res.mutantsCaught).toEqual([{ mutant: 'no-hello', caught: true }]);
    expect(res.validated).toBe(true);
    expect(res.typeErrors).toEqual([]);
    expect(await readdir(wsRoot)).toEqual([]);
    expect(existsSync(path.join(repoNodeModules, '@playwright', 'test', 'cli.js'))).toBe(true);
    expect(runner.isBusy()).toBe(false);
  }, 120_000);

  it('failing run -> status failed, exit code 1, error text without ANSI, screenshot, not validated', async () => {
    const code = `import { test, expect } from '@playwright/test';
test('wrong expectation', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Nope', { timeout: 1000 });
});
`;
    const res = await runner.run({ exerciseId: 'fail-js', language: 'js', code });
    expect(res.status).toBe('failed');
    expect(res.exitCode).toBe(1);
    expect(res.tests[0]!.status).toBe('failed');
    expect(res.tests[0]!.error).toBeTruthy();
    // eslint-disable-next-line no-control-regex -- asserts that ANSI escape codes were stripped
    expect(res.tests[0]!.error).not.toMatch(/\u001b\[/);
    expect(res.validated).toBe(false);
    expect(res.screenshotBase64).toBeTruthy();
    expect(await readdir(wsRoot)).toEqual([]);
  }, 120_000);

  it('a weak test that misses the mutant is never validated', async () => {
    const code = `import { test, expect } from '@playwright/test';
test('only checks status', async ({ request }) => {
  expect((await request.get('/')).status()).toBe(200);
});
`;
    const res = await runner.run({ exerciseId: 'weak-mutant', language: 'js', code });
    expect(res.status).toBe('passed');
    expect(res.mutantsCaught).toEqual([{ mutant: 'no-hello', caught: false }]);
    expect(res.validated).toBe(false);
  }, 120_000);

  it('TS type error is reported in typeErrors and blocks validation', async () => {
    const code = `import { test, expect } from '@playwright/test';
const n: number = 'not a number';
test('runs anyway', async ({ request }) => {
  expect((await request.get('/')).ok()).toBe(true);
  expect(n).toBeDefined();
});
`;
    const res = await runner.run({ exerciseId: 'ts-types', language: 'ts', code });
    expect(res.typeErrors.length).toBeGreaterThan(0);
    expect(res.typeErrors.join('\n')).toMatch(/TS2322/);
    expect(res.validated).toBe(false);
  }, 120_000);

  it('TS run without type errors passes (junction resolves @playwright/test types)', async () => {
    const res = await runner.run({ exerciseId: 'pass-js', language: 'ts', code: passingJs });
    expect(res.typeErrors).toEqual([]);
    expect(res.status).toBe('passed');
    expect(res.validated).toBe(true);
  }, 120_000);

  it('timeout kills the process tree (no orphan worker) and cleans up', async () => {
    pids.length = 0;
    const code = `import { test } from '@playwright/test';
test('hangs', async ({ request }) => {
  test.setTimeout(0);
  await request.get('/pid?pid=' + process.pid);
  await new Promise(() => {});
});
`;
    const t0 = Date.now();
    const res = await runner.run({ exerciseId: 'hang', language: 'js', code });
    expect(res.status).toBe('timeout');
    expect(res.exitCode).toBeNull();
    expect(res.validated).toBe(false);
    expect(Date.now() - t0).toBeLessThan(30_000);
    expect(pids.length).toBe(1);
    await new Promise((r) => setTimeout(r, 1500));
    expect(alive(pids[0]!)).toBe(false);
    expect(await readdir(wsRoot)).toEqual([]);
  }, 60_000);

  it('caps output at 256KB per stream and sets truncated', async () => {
    const code = `import { test } from '@playwright/test';
test('spam', async () => {
  for (let i = 0; i < 200; i++) console.log('x'.repeat(10000));
});
`;
    const res = await runner.run({ exerciseId: 'spam', language: 'js', code });
    expect(res.truncated).toBe(true);
    expect(Buffer.byteLength(res.stdout)).toBeLessThanOrEqual(256 * 1024);
    expect(Buffer.byteLength(res.stderr)).toBeLessThanOrEqual(256 * 1024);
  }, 120_000);

  it('child env contains no secrets and TEMP points into the workspace', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-secret-test';
    process.env.GITHUB_TOKEN = 'ghp_secret_test';
    process.env.MY_SECRET = 'hunter2';
    try {
      const code = `import { test } from '@playwright/test';
test('dump env', async () => {
  console.log('ENVKEYS=' + JSON.stringify(Object.keys(process.env)));
  console.log('ENVVALS=' + JSON.stringify(Object.values(process.env)));
  console.log('TEMP=' + process.env.TEMP);
});
`;
      const res = await runner.run({ exerciseId: 'env-dump', language: 'js', code });
      expect(res.status).toBe('passed');
      const keys = JSON.parse(/ENVKEYS=(.*)/.exec(res.stdout)![1]!) as string[];
      expect(keys.join(',')).not.toMatch(/ANTHROPIC|TOKEN|SECRET|KEY/i);
      expect(res.stdout).not.toContain('sk-secret-test');
      expect(res.stdout).not.toContain('hunter2');
      expect(res.stdout).not.toContain('ghp_secret_test');
      expect(/TEMP=(.*)/.exec(res.stdout)![1]!.trim().startsWith(wsRoot)).toBe(true);
    } finally {
      delete process.env.ANTHROPIC_API_KEY;
      delete process.env.GITHUB_TOKEN;
      delete process.env.MY_SECRET;
    }
  }, 120_000);

  it('rejects a second concurrent run with busy, then recovers', async () => {
    const code = `import { test } from '@playwright/test';
test('slow', async () => { await new Promise((r) => setTimeout(r, 2500)); });
`;
    const first = runner.run({ exerciseId: 'slow', language: 'js', code });
    expect(runner.isBusy()).toBe(true);
    await expect(runner.run({ exerciseId: 'slow', language: 'js', code })).rejects.toMatchObject({ code: 'busy' });
    const res = await first;
    expect(res.status).toBe('passed');
    expect(runner.isBusy()).toBe(false);
  }, 120_000);

  it('rejects invalid requests with ExecError(invalid)', async () => {
    const bad = [
      { exerciseId: '../pass-js', language: 'js', code: 'x' },
      { exerciseId: '..\\..\\x', language: 'js', code: 'x' },
      { exerciseId: 'pass-js/../fail-js', language: 'js', code: 'x' },
      { exerciseId: 'C:\\Windows', language: 'js', code: 'x' },
      { exerciseId: 'does-not-exist', language: 'js', code: 'x' },
      { exerciseId: 'fail-js', language: 'ts', code: 'x' }, // unsupported language
      { exerciseId: 'pass-js', language: 'py', code: 'x' }, // bad enum
      { exerciseId: 'pass-js', language: 'js', code: 'x'.repeat(50_001) },
    ];
    for (const b of bad) {
      const err = await runner.run(b as never).catch((e: unknown) => e);
      expect(err).toBeInstanceOf(ExecError);
      expect((err as ExecError).code).toBe('invalid');
    }
    expect(runner.isBusy()).toBe(false);
  });

  it('throws unavailable (never fakes a result) when chromium is missing', async () => {
    const prev = process.env.PLAYWRIGHT_BROWSERS_PATH;
    // availability() resolves the real registry; simulate by pointing at a bad runner config instead.
    const r = createRunner({ contentDir, workspaceRoot: wsRoot, practiceBaseUrl: 'bogus' });
    await expect(r.run({ exerciseId: 'pass-js', language: 'js', code: passingJs })).rejects.toMatchObject({ code: 'unavailable' });
    expect(process.env.PLAYWRIGHT_BROWSERS_PATH).toBe(prev);
  });

  it('sweepStale removes leftover workspaces (including junction without touching node_modules)', async () => {
    const stale = path.join(wsRoot, 'stale-run');
    await mkdir(stale, { recursive: true });
    const { symlink } = await import('node:fs/promises');
    await symlink(repoNodeModules, path.join(stale, 'node_modules'), 'junction');
    await runner.sweepStale();
    expect(await readdir(wsRoot)).toEqual([]);
    expect(existsSync(path.join(repoNodeModules, '@playwright', 'test', 'cli.js'))).toBe(true);
  });
});
