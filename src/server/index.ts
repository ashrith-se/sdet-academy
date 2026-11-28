import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HOST, PORTS, RunRequest, type Language } from '../shared/schemas.js';
import { loadContent } from './content/loader.js';
import { createRunner, ExecError } from './execution/index.js';
import { openStore } from './persistence/index.js';
import { progressRouter } from './routes/progress.js';
import { quizRouter } from './routes/quizzes.js';
import { loadInventory } from './content/inventory.js';
import { buildOutline } from './content/outline.js';
import { engagementRouter, loadAchievements } from './routes/engagement.js';
import { startPracticeApp } from '../practice-app/index.js';
import { loadInterview, loadLibrary, type InterviewStore, type LibraryStore } from './content/interview.js';
import { interviewRouter, libraryRouter, readinessRouter } from './routes/interview.js';
import { evaluateReadiness } from './interview/readiness.js';
import { computeMastery } from './mastery/engine.js';
import { weakSkills } from './interview/logic.js';
import { jsonErrorHandler, localOnly } from './security.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ID = /^[a-z0-9-]+$/;

export interface StartOptions {
  port?: number;
  contentDir?: string;
  dataFile?: string;
  workspaceRoot?: string;
  practicePort?: number;
  /** serve built web app from dist/ (production `npm start`) */
  serveWeb?: boolean;
  /** tests may inject interview/library content instead of loading it from contentDir */
  interview?: InterviewStore;
  library?: LibraryStore;
}

export async function startServer(opts: StartOptions = {}) {
  const contentDir = opts.contentDir ?? path.join(ROOT, 'content');
  const content = loadContent(contentDir);
  const interview =
    opts.interview ??
    loadInterview(contentDir, {
      skills: new Set(loadInventory(contentDir).skills.map((s) => s.id)),
      masterySkills: new Set(content.skills.map((s) => s.id)),
      lessons: new Set(content.curriculum.lessons.map((l) => l.id)),
      exercises: new Set(content.exercises.map((e) => e.id)),
    });
  const library = opts.library ?? loadLibrary(contentDir);
  const store = openStore(opts.dataFile ?? path.join(ROOT, '.data', 'academy.db'));
  const practice = await startPracticeApp({ port: opts.practicePort ?? PORTS.practice, host: HOST });
  const runner = createRunner({
    contentDir,
    workspaceRoot: opts.workspaceRoot ?? path.join(ROOT, '.runtime', 'ws'),
    practiceBaseUrl: practice.url,
  });
  await runner.sweepStale();

  const app = express();
  app.disable('x-powered-by');
  app.set('env', 'production'); // no stack traces in error pages
  app.use(localOnly); // refuse DNS-rebinding and cross-site requests before anything else runs
  // Small bodies for everything except the backup route, which has its own larger (but still capped) parser in routes/progress.ts.
  const smallJson = express.json({ limit: '200kb' });
  app.use((req, res, next) => (req.path === '/api/backup' ? next() : smallJson(req, res, next)));

  app.get('/api/health', (_req, res) => {
    const a = runner.availability();
    res.json({ ok: true, executionAvailable: a.ok, reason: a.reason, practiceUrl: practice.url });
  });
  app.get('/api/curriculum', (_req, res) => res.json(content.curriculum));
  const outline = buildOutline(loadInventory(contentDir), content.curriculum.lessons);
  app.get('/api/outline', (_req, res) => res.json(outline));
  app.get('/api/skills', (_req, res) => res.json(content.skills));
  app.get('/api/lessons/:id', (req, res) => {
    const l = ID.test(req.params.id) ? content.lesson(req.params.id) : undefined;
    if (!l) return void res.status(404).json({ error: 'lesson not found' });
    res.json(l);
  });
  app.get('/api/exercises/:id', (req, res) => {
    const def = ID.test(req.params.id) ? content.exercise(req.params.id) : undefined;
    const lang = req.query.lang as Language;
    if (!def || (lang !== 'js' && lang !== 'ts') || !def.languages.includes(lang)) {
      return void res.status(404).json({ error: 'exercise/language not found' });
    }
    res.json({ def, starter: content.starter(def.id, lang) ?? '' });
  });
  app.post('/api/exercises/:id/solution', (req, res) => {
    const lang = req.body?.language as Language;
    const sol = ID.test(req.params.id) && (lang === 'js' || lang === 'ts') ? content.solution(req.params.id, lang) : undefined;
    if (sol === undefined) return void res.status(404).json({ error: 'solution not found' });
    store.recordEvent?.({ type: 'solution-revealed', exerciseId: req.params.id, language: lang });
    res.json({ solution: sol });
  });
  app.post('/api/run', async (req, res) => {
    const parsed = RunRequest.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: 'invalid request', issues: parsed.error.issues });
    try {
      res.json(await runner.run(parsed.data));
    } catch (e) {
      if (e instanceof ExecError) {
        const status = e.code === 'busy' ? 409 : e.code === 'unavailable' ? 503 : 400;
        return void res.status(status).json({ error: e.message, code: e.code });
      }
      console.error('run failed', e);
      res.status(500).json({ error: 'internal error' });
    }
  });
  app.use('/api', quizRouter({ store, getQuiz: (id) => content.quiz(id), getPublic: (id) => content.quizPublic(id) }));
  app.use('/api', interviewRouter({ store, getQuestions: () => interview.questions, getMocks: () => interview.mocks, getLessons: () => content.curriculum.lessons }));
  app.use(
    '/api',
    readinessRouter({
      compute: () => {
        const events = store.listEvents();
        const mastery = computeMastery({
          skills: content.skills,
          lessons: content.curriculum.lessons,
          exercises: content.exercises,
          events,
          revisionFlags: store.getRevisionFlags(),
          now: new Date(),
          interviewWeakSkills: weakSkills(events),
        });
        return evaluateReadiness({ file: interview.readiness, skills: content.skills, lessons: content.curriculum.lessons, exercises: content.exercises, mastery, events });
      },
    }),
  );
  app.use('/api', libraryRouter({ getLibrary: () => library }));
  app.use('/api', engagementRouter({ store, getSkills: () => content.skills, getLessons: () => content.curriculum.lessons, getExercises: () => content.exercises, getAchievements: () => loadAchievements(path.join(contentDir, 'achievements.json')) }));
  app.use(
    '/api',
    progressRouter({
      store,
      getSkills: () => content.skills,
      getLessons: () => content.curriculum.lessons,
      getExercises: () => content.exercises,
    }),
  );

  if (opts.serveWeb) {
    const dist = path.join(ROOT, 'dist');
    if (fs.existsSync(dist)) {
      app.use(express.static(dist));
      app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
    }
  }
  app.use(jsonErrorHandler);

  const server = await new Promise<import('node:http').Server>((resolve, reject) => {
    const s = app.listen(opts.port ?? PORTS.api, HOST, () => resolve(s));
    s.once('error', reject);
  });
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : (opts.port ?? PORTS.api);
  return {
    url: `http://${HOST}:${port}`,
    practiceUrl: practice.url,
    async close() {
      await new Promise<void>((r) => server.close(() => r()));
      await practice.close();
      (store as { close?: () => void }).close?.();
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const serveWeb = process.env.NODE_ENV === 'production' || process.argv.includes('--serve-web');
  // Env overrides exist so end-to-end tests can use a throwaway database and ports (never the learner's data).
  const num = (v: string | undefined) => (v ? Number(v) : undefined);
  startServer({
    serveWeb,
    port: num(process.env.ACADEMY_PORT),
    practicePort: num(process.env.ACADEMY_PRACTICE_PORT),
    dataFile: process.env.ACADEMY_DATA_FILE,
  }).then((s) => {
    console.log(`Academy API: ${s.url}\nPractice app: ${s.practiceUrl}`);
    const stop = () => void s.close().finally(() => process.exit(0));
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
  });
}
