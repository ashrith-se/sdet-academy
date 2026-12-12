/**
 * Playwright runtime: runs learner code in a throwaway workspace and derives results from the real
 * process exit code / JSON report. Nothing here fakes a result: if the toolchain is missing, run() throws
 * ExecError('unavailable').
 *
 * Module resolution: the workspace gets a directory JUNCTION `node_modules` -> <repo>/node_modules
 * (no admin rights needed on Windows, works for Playwright's ESM/CJS loaders, tsc and @types).
 * NODE_PATH is not used because ESM resolution ignores it. The junction is removed with unlink/rmdir
 * (never recursively) before the workspace is deleted, so repo node_modules is never touched.
 */
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { lstat, mkdir, readFile, readdir, rm, rmdir, symlink, unlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ExerciseDef, RunRequest, RunResult } from '../../shared/schemas.js';

export type Runner = {
  run(req: RunRequest): Promise<RunResult>;
  isBusy(): boolean;
  availability(): { ok: boolean; reason?: string };
  sweepStale(): Promise<void>;
};

export class ExecError extends Error {
  readonly code: 'invalid' | 'busy' | 'unavailable';
  constructor(code: 'invalid' | 'busy' | 'unavailable', message: string) {
    super(message);
    this.name = 'ExecError';
    this.code = code;
  }
}

const OUTPUT_CAP = 256 * 1024;
const SCREENSHOT_CAP = 1_500_000;
const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const FILE_RE = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,80}$/;
// eslint-disable-next-line no-control-regex -- intentionally matches ANSI escape codes to strip them
const ANSI_RE = /\u001b\[[0-9;?]*[ -/]*[@-~]/g;
const stripAnsi = (s: string) => s.replace(ANSI_RE, '');

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(here, '..', '..', '..');
const REPO_NODE_MODULES = path.join(REPO_ROOT, 'node_modules');
const PW_CLI = path.join(REPO_NODE_MODULES, '@playwright', 'test', 'cli.js');
const TSC = path.join(REPO_NODE_MODULES, 'typescript', 'bin', 'tsc');

type Test = RunResult['tests'][number];
type Phase = {
  status: RunResult['status'];
  exitCode: number | null;
  stdout: string;
  stderr: string;
  truncated: boolean;
  tests: Test[];
  reportErrors: string[];
  screenshot?: string;
};

function chromiumPath(): string | null {
  try {
    const req = createRequire(path.join(REPO_ROOT, 'package.json'));
    const pw = req('playwright-core') as { chromium: { executablePath(): string } };
    const p = pw.chromium.executablePath();
    return p && existsSync(p) ? p : null;
  } catch {
    return null;
  }
}

function chromiumCachePath(executable: string): string | null {
  // macOS places Chromium several levels inside a .app bundle, while Windows and Linux use shallower layouts.
  // Find the versioned browser directory instead of relying on a fixed number of parent-directory steps.
  let dir = path.dirname(executable);
  while (dir !== path.dirname(dir)) {
    if (/^chromium-\d+$/.test(path.basename(dir))) return path.dirname(dir);
    dir = path.dirname(dir);
  }
  return null;
}

function sanitisedEnv(workspace: string): NodeJS.ProcessEnv {
  const src = process.env;
  const env: NodeJS.ProcessEnv = {};
  for (const k of ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'windir', 'SystemDrive', 'COMSPEC', 'PATHEXT',
    'LOCALAPPDATA', 'USERPROFILE', 'APPDATA', 'ProgramFiles', 'ProgramFiles(x86)', 'ProgramData',
    'NUMBER_OF_PROCESSORS', 'PROCESSOR_ARCHITECTURE', 'OS', 'LANG']) {
    if (src[k] !== undefined) env[k] = src[k];
  }
  env.TEMP = workspace;
  env.TMP = workspace;
  env.TMPDIR = workspace;
  env.FORCE_COLOR = '0';
  // Browsers: keep an explicit override if the host had one, otherwise pin to the cache that holds our chromium.
  const exe = chromiumPath();
  if (src.PLAYWRIGHT_BROWSERS_PATH) env.PLAYWRIGHT_BROWSERS_PATH = src.PLAYWRIGHT_BROWSERS_PATH;
  else if (exe) {
    const cachePath = chromiumCachePath(exe);
    if (cachePath) env.PLAYWRIGHT_BROWSERS_PATH = cachePath;
  }
  return env;
}

class Collector {
  private chunks: Buffer[] = [];
  private size = 0;
  truncated = false;
  push(b: Buffer) {
    const room = OUTPUT_CAP - this.size;
    if (room <= 0) {
      this.truncated = true;
      return;
    }
    if (b.length > room) {
      this.chunks.push(b.subarray(0, room));
      this.size += room;
      this.truncated = true;
    } else {
      this.chunks.push(b);
      this.size += b.length;
    }
  }
  text() {
    return stripAnsi(Buffer.concat(this.chunks).toString('utf8'));
  }
}

function killTree(pid: number | undefined) {
  if (!pid) return;
  if (process.platform === 'win32') {
    try {
      spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { shell: false, stdio: 'ignore', windowsHide: true }).on('error', () => {});
    } catch {
      /* ignore */
    }
  } else {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      try {
        process.kill(pid, 'SIGKILL');
      } catch {
        /* ignore */
      }
    }
  }
}

type SpawnOut = { exitCode: number | null; stdout: string; stderr: string; truncated: boolean; timedOut: boolean; spawnError?: string };

function runProcess(args: string[], cwd: string, env: NodeJS.ProcessEnv, timeoutMs: number): Promise<SpawnOut> {
  return new Promise((resolve) => {
    const out = new Collector();
    const err = new Collector();
    let timedOut = false;
    let settled = false;
    // eslint-disable-next-line prefer-const -- referenced by closures before the timeout is created
    let timer: NodeJS.Timeout | undefined;
    let child;
    try {
      child = spawn(process.execPath, args, {
        cwd,
        env,
        shell: false,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: process.platform !== 'win32',
      });
    } catch (e) {
      resolve({ exitCode: null, stdout: '', stderr: '', truncated: false, timedOut: false, spawnError: String(e) });
      return;
    }
    const finish = (code: number | null, spawnError?: string) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve({ exitCode: code, stdout: out.text(), stderr: err.text(), truncated: out.truncated || err.truncated, timedOut, spawnError });
    };
    timer = setTimeout(() => {
      timedOut = true;
      killTree(child.pid);
      setTimeout(() => finish(null), 5000).unref(); // do not hang if the pipes never close
    }, timeoutMs);
    child.stdout!.on('data', (b: Buffer) => out.push(b));
    child.stderr!.on('data', (b: Buffer) => err.push(b));
    child.on('error', (e) => finish(null, String(e)));
    child.on('close', (code) => finish(code));
  });
}

async function removeWorkspace(dir: string) {
  const nm = path.join(dir, 'node_modules');
  let st;
  try {
    st = await lstat(nm);
  } catch {
    st = undefined;
  }
  if (st) {
    if (!st.isSymbolicLink()) {
      await rm(nm, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    } else {
      try {
        await unlink(nm);
      } catch {
        await rmdir(nm); // throws (aborting the delete) if it cannot detach the link
      }
    }
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 });
}

function parseReport(raw: string): { tests: Test[]; errors: string[]; screenshotPath?: string } {
  const tests: Test[] = [];
  const errors: string[] = [];
  let screenshotPath: string | undefined;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const j = JSON.parse(raw) as any;
  for (const e of j.errors ?? []) errors.push(stripAnsi(String(e?.message ?? e?.stack ?? JSON.stringify(e))));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const walk = (suite: any, prefix: string[]) => {
    const p = suite.title && !/\.(spec|test)\.[cm]?[jt]s$/.test(suite.title) ? [...prefix, suite.title] : prefix;
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const results: any[] = t.results ?? [];
        const last = results[results.length - 1];
        let status: Test['status'] = last?.status ?? (t.status === 'skipped' ? 'skipped' : 'interrupted');
        if (!['passed', 'failed', 'timedOut', 'skipped', 'interrupted'].includes(status)) status = 'failed';
        const err = last?.error?.message ?? last?.errors?.[0]?.message;
        tests.push({
          title: [...p, spec.title].join(' > '),
          status,
          durationMs: Number(last?.duration ?? 0),
          ...(err ? { error: stripAnsi(String(err)) } : {}),
        });
        if (!screenshotPath && status !== 'passed' && status !== 'skipped') {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const att = (last?.attachments ?? []).find((a: any) => a.contentType === 'image/png' && a.path);
          if (att) screenshotPath = att.path;
        }
      }
    }
    for (const s of suite.suites ?? []) walk(s, p);
  };
  for (const s of j.suites ?? []) walk(s, []);
  return { tests, errors, screenshotPath };
}

export function createRunner(opts: { contentDir: string; workspaceRoot: string; practiceBaseUrl: string }): Runner {
  const contentDir = path.resolve(opts.contentDir);
  const workspaceRoot = path.resolve(opts.workspaceRoot);
  const exercisesDir = path.join(contentDir, 'exercises');
  let busy = false;
  let activeWorkspace: string | null = null;

  const availability = (): { ok: boolean; reason?: string } => {
    if (!existsSync(process.execPath)) return { ok: false, reason: 'Node executable not found' };
    if (!existsSync(PW_CLI)) return { ok: false, reason: 'Playwright test CLI not found in node_modules (@playwright/test)' };
    if (!chromiumPath()) return { ok: false, reason: 'Chromium browser is not installed for Playwright (run "npx playwright install chromium")' };
    try {
      new URL(opts.practiceBaseUrl);
    } catch {
      return { ok: false, reason: 'practiceBaseUrl is not a valid URL' };
    }
    return { ok: true };
  };

  async function loadExercise(req: RunRequest) {
    const id = req.exerciseId;
    if (!ID_RE.test(id)) throw new ExecError('invalid', 'Invalid exercise id');
    const dir = path.resolve(exercisesDir, id);
    if (path.dirname(dir) !== exercisesDir) throw new ExecError('invalid', 'Invalid exercise id');
    let def: ExerciseDef;
    try {
      def = ExerciseDef.parse(JSON.parse(await readFile(path.join(dir, 'exercise.json'), 'utf8')));
    } catch {
      throw new ExecError('invalid', 'Unknown exercise');
    }
    if (def.id !== id) throw new ExecError('invalid', 'Exercise definition mismatch');
    if (!def.languages.includes(req.language)) throw new ExecError('invalid', `Exercise does not support ${req.language}`);
    const learnerFile = def.learnerFile[req.language];
    if (!learnerFile || !FILE_RE.test(learnerFile) || learnerFile === 'playwright.config.mjs' || learnerFile === 'package.json') {
      throw new ExecError('invalid', 'Exercise has no learner file for this language');
    }
    let validateSrc: { name: string; content: string } | undefined;
    const vname = def.mode === 'node' ? `validate.node.${req.language}` : `validate.spec.${req.language}`;
    try {
      validateSrc = { name: vname, content: await readFile(path.join(dir, vname), 'utf8') };
    } catch {
      /* optional */
    }
    return { def, learnerFile, validateSrc };
  }

  function configSource(): string {
    return `import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  testMatch: /.*\\.(spec|test)\\.[cm]?[jt]s$/,
  testIgnore: '**/node_modules/**',
  workers: 1,
  retries: 0,
  fullyParallel: false,
  timeout: 20000,
  expect: { timeout: 5000 },
  reporter: [['json', { outputFile: 'report.json' }], ['line']],
  outputDir: 'test-results',
  use: {
    baseURL: ${JSON.stringify(opts.practiceBaseUrl)},
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    extraHTTPHeaders: process.env.MUTANT_ID ? { 'x-mutant': process.env.MUTANT_ID } : {},
  },
});
`;
  }

  // Fast path for fundamentals: runs the hidden node:test file (which imports the learner module) in a plain Node
  // process. Same safety rules as the Playwright path: shell:false, sanitised env, timeout, output cap, throwaway workspace.
  const HARNESS = `import { run } from 'node:test';
import { writeFileSync } from 'node:fs';
const tests = [];
const ms = (d) => Math.round(d?.details?.duration_ms ?? 0);
const stream = run({ files: [process.argv[2]], concurrency: false });
stream.on('test:pass', (d) => { if (d.details?.type !== 'suite') tests.push({ title: d.name, status: 'passed', durationMs: ms(d) }); });
stream.on('test:fail', (d) => {
  if (d.details?.type === 'suite') return;
  const e = d.details?.error;
  const msg = String(e?.cause?.message ?? e?.message ?? e);
  tests.push({ title: d.name, status: 'failed', durationMs: ms(d), error: msg.slice(0, 4000) });
});
stream.on('test:stdout', (d) => process.stdout.write(d.message));
stream.on('test:stderr', (d) => process.stderr.write(d.message));
for await (const _ of stream) { /* drain */ }
writeFileSync('node-results.json', JSON.stringify(tests));
process.exit(tests.length > 0 && tests.every((t) => t.status === 'passed') ? 0 : 1);
`;
  // Adds the planted-bug header to fetch() when a mutant is active, so a plain Node "test robot" can be validated against the bugs.
  const PRELOAD = `const orig = globalThis.fetch;
globalThis.fetch = (input, init = {}) => {
  const m = process.env.MUTANT_ID;
  if (!m) return orig(input, init);
  const h = new Headers(init.headers ?? (typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined));
  h.set('x-mutant', m);
  return orig(input, { ...init, headers: h });
};
`;

  async function nodePhase(ws: string, env: NodeJS.ProcessEnv, validateName: string, timeoutMs: number, mutant?: string): Promise<Phase> {
    await rm(path.join(ws, 'node-results.json'), { force: true });
    const nenv: NodeJS.ProcessEnv = { ...env, PRACTICE_URL: opts.practiceBaseUrl, NODE_OPTIONS: '--import=./academy-preload.mjs' };
    if (mutant) nenv.MUTANT_ID = mutant;
    const r = await runProcess(['academy-harness.mjs', validateName], ws, nenv, timeoutMs);
    const phase: Phase = { status: 'error', exitCode: r.exitCode, stdout: r.stdout, stderr: r.stderr, truncated: r.truncated, tests: [], reportErrors: [] };
    if (r.spawnError) {
      phase.stderr += `\n${r.spawnError}`;
      return phase;
    }
    try {
      phase.tests = JSON.parse(await readFile(path.join(ws, 'node-results.json'), 'utf8')) as Test[];
    } catch {
      /* no results file: the process crashed before finishing */
    }
    if (r.timedOut) {
      phase.status = 'timeout';
      phase.exitCode = null;
    } else if (r.exitCode === 0 && phase.tests.length > 0) phase.status = 'passed';
    else if (phase.tests.some((t) => t.status === 'failed')) phase.status = 'failed';
    else phase.status = 'error';
    return phase;
  }

  async function playwrightPhase(ws: string, env: NodeJS.ProcessEnv, file: string, timeoutMs: number, mutant?: string): Promise<Phase> {
    await rm(path.join(ws, 'report.json'), { force: true });
    await rm(path.join(ws, 'test-results'), { recursive: true, force: true });
    const penv = { ...env };
    if (mutant) penv.MUTANT_ID = mutant;
    const r = await runProcess([PW_CLI, 'test', '--config', 'playwright.config.mjs', file], ws, penv, timeoutMs);
    const phase: Phase = { status: 'error', exitCode: r.exitCode, stdout: r.stdout, stderr: r.stderr, truncated: r.truncated, tests: [], reportErrors: [] };
    if (r.spawnError) {
      phase.stderr += `\n${r.spawnError}`;
      return phase;
    }
    let rep: ReturnType<typeof parseReport> | undefined;
    try {
      rep = parseReport(await readFile(path.join(ws, 'report.json'), 'utf8'));
    } catch {
      /* no report */
    }
    if (rep) {
      phase.tests = rep.tests;
      phase.reportErrors = rep.errors;
      if (rep.screenshotPath) {
        try {
          const buf = await readFile(rep.screenshotPath);
          if (buf.length <= SCREENSHOT_CAP) phase.screenshot = buf.toString('base64');
        } catch {
          /* ignore */
        }
      }
    }
    if (r.timedOut) {
      phase.status = 'timeout';
      phase.exitCode = null; // the code seen after a forced kill is meaningless
    }
    else if (r.exitCode === 0) phase.status = rep && rep.tests.length > 0 ? 'passed' : 'error';
    else if (!rep || rep.tests.length === 0) phase.status = 'error';
    else phase.status = 'failed';
    return phase;
  }

  async function typeCheck(ws: string, env: NodeJS.ProcessEnv, file: string): Promise<string[]> {
    if (!existsSync(TSC)) return ['TypeScript compiler not found in node_modules'];
    const r = await runProcess(
      [TSC, '--noEmit', '--strict', '--pretty', 'false', '--target', 'ES2022', '--module', 'NodeNext',
        '--moduleResolution', 'NodeNext', '--skipLibCheck', '--lib', 'ES2022,DOM', file],
      ws, env, 45_000);
    if (r.timedOut) return ['tsc timed out'];
    if (r.exitCode === 0) return [];
    const lines = (r.stdout + '\n' + r.stderr).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return lines.length ? lines : ['tsc failed'];
  }

  async function run(rawReq: RunRequest): Promise<RunResult> {
    const parsed = RunRequest.safeParse(rawReq);
    if (!parsed.success) throw new ExecError('invalid', 'Invalid run request');
    const req = parsed.data;
    if (busy) throw new ExecError('busy', 'A run is already in progress');
    busy = true;
    let ws: string | null = null;
    try {
      const { def, learnerFile, validateSrc } = await loadExercise(req);
      const av = availability();
      if (!av.ok) throw new ExecError('unavailable', av.reason ?? 'Execution unavailable');

      const runId = randomUUID();
      ws = path.join(workspaceRoot, runId);
      activeWorkspace = ws;
      const started = Date.now();
      await mkdir(ws, { recursive: true });
      await symlink(REPO_NODE_MODULES, path.join(ws, 'node_modules'), 'junction');
      await writeFile(path.join(ws, 'package.json'), '{"type":"module","private":true}\n');
      await writeFile(path.join(ws, 'playwright.config.mjs'), configSource());
      await writeFile(path.join(ws, learnerFile), req.code);
      const env = sanitisedEnv(ws);
      const timeoutMs = def.timeoutMs > 0 ? def.timeoutMs : 60000;

      if (def.mode === 'node') {
        if (!validateSrc) throw new ExecError('invalid', 'Exercise is misconfigured: node exercise has no validate.node file');
        await writeFile(path.join(ws, validateSrc.name), validateSrc.content);
        await writeFile(path.join(ws, 'academy-harness.mjs'), HARNESS);
        await writeFile(path.join(ws, 'academy-preload.mjs'), PRELOAD);
        const nodeTypeErrors = req.language === 'ts' ? await typeCheck(ws, env, learnerFile) : [];
        const nodeMain = await nodePhase(ws, env, validateSrc.name, timeoutMs);
        const nodeMutants: RunResult['mutantsCaught'] = [];
        for (const m of def.mutants) {
          if (nodeMain.status !== 'passed') {
            nodeMutants.push({ mutant: m, caught: false });
            continue;
          }
          const mp = await nodePhase(ws, env, validateSrc.name, timeoutMs, m);
          nodeMutants.push({ mutant: m, caught: mp.status === 'failed' });
        }
        const nodeWs = ws;
        return {
          runId,
          status: nodeMain.status,
          exitCode: nodeMain.exitCode,
          durationMs: Date.now() - started,
          tests: nodeMain.tests,
          stdout: nodeMain.stdout,
          stderr: nodeMain.stderr,
          truncated: nodeMain.truncated,
          typeErrors: nodeTypeErrors.map((l) => l.split(nodeWs).join('<workspace>')),
          mutantsCaught: nodeMutants,
          validated: nodeMain.status === 'passed' && nodeTypeErrors.length === 0 && nodeMutants.every((m) => m.caught),
        };
      }

      const learnerIsSpec = /\.(spec|test)\.[cm]?[jt]s$/.test(learnerFile);
      // If the learner file is a plain module, the hidden spec is the test entry point.
      if (!learnerIsSpec && !validateSrc) {
        throw new ExecError('invalid', 'Exercise is misconfigured: learner file is not a spec and there is no validate spec');
      }
      const mainFile = learnerIsSpec ? learnerFile : validateSrc!.name;
      if (!learnerIsSpec) await writeFile(path.join(ws, validateSrc!.name), validateSrc!.content);

      const typeErrors = req.language === 'ts' ? await typeCheck(ws, env, learnerFile) : [];
      const main = await playwrightPhase(ws, env, mainFile, timeoutMs);

      // Hidden outcome-validation spec (only when the learner file is itself a spec).
      let hiddenOk = true;
      if (learnerIsSpec && validateSrc) {
        if (main.status === 'passed') {
          await writeFile(path.join(ws, validateSrc.name), validateSrc.content);
          const v = await playwrightPhase(ws, env, validateSrc.name, timeoutMs);
          hiddenOk = v.status === 'passed';
          await rm(path.join(ws, validateSrc.name), { force: true });
        } else hiddenOk = false;
      }

      const mutantsCaught: RunResult['mutantsCaught'] = [];
      for (const m of def.mutants) {
        if (main.status !== 'passed') {
          mutantsCaught.push({ mutant: m, caught: false });
          continue;
        }
        const mp = await playwrightPhase(ws, env, mainFile, timeoutMs, m);
        mutantsCaught.push({ mutant: m, caught: mp.status === 'failed' });
      }

      let stderr = main.stderr;
      if (main.reportErrors.length) stderr += (stderr ? '\n' : '') + main.reportErrors.join('\n');
      const validated = main.status === 'passed' && hiddenOk && typeErrors.length === 0 && mutantsCaught.every((m) => m.caught);
      const wsRef = ws;
      return {
        runId,
        status: main.status,
        exitCode: main.exitCode,
        durationMs: Date.now() - started,
        tests: main.tests,
        stdout: main.stdout,
        stderr,
        truncated: main.truncated,
        typeErrors: typeErrors.map((l) => l.split(wsRef).join('<workspace>')),
        mutantsCaught,
        validated,
        ...(main.screenshot ? { screenshotBase64: main.screenshot } : {}),
      };
    } finally {
      try {
        if (ws) await removeWorkspace(ws);
      } catch {
        /* sweepStale will retry */
      }
      activeWorkspace = null;
      busy = false;
    }
  }

  async function sweepStale() {
    let entries: string[];
    try {
      entries = await readdir(workspaceRoot);
    } catch {
      return;
    }
    for (const e of entries) {
      const dir = path.join(workspaceRoot, e);
      if (activeWorkspace && dir === activeWorkspace) continue;
      try {
        await removeWorkspace(dir);
      } catch {
        /* best effort */
      }
    }
  }

  return { run, isBusy: () => busy, availability, sweepStale };
}
