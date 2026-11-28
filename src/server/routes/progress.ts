import express from 'express';
import { z } from 'zod';
import { EvidenceEvent, SkillLanguage } from '../../shared/schemas.js';
import type { ExerciseDef, LessonMeta, Skill } from '../../shared/schemas.js';
import { BackupSchema, type Store } from '../persistence/index.js';
import { computeMastery } from '../mastery/engine.js';
import { weakSkills } from '../interview/logic.js';

export type ProgressDeps = {
  store: Store;
  getSkills(): Skill[];
  getLessons(): LessonMeta[];
  getExercises(): ExerciseDef[];
};

const RevisionBody = z.object({ skillId: z.string().min(1), language: SkillLanguage, flag: z.boolean() });
const ConfirmBody = z.object({ confirm: z.literal(true) });

export function progressRouter(deps: ProgressDeps): express.Router {
  const { store } = deps;
  const r = express.Router();
  r.use(express.json({ limit: '5mb' })); // the global 200 kb parser skips /api/backup, so this is the real (still capped) limit

  const bad = (res: express.Response, msg: string, details?: unknown) => res.status(400).json({ error: msg, details });

  r.get('/progress', (_req, res) => res.json(store.getProgress()));

  r.post('/progress/event', (req, res) => {
    const p = EvidenceEvent.safeParse(req.body);
    if (!p.success) return bad(res, 'Invalid evidence event', p.error.issues);
    store.addEvent(p.data);
    res.status(204).end();
  });

  r.get('/mastery', (_req, res) => {
    const events = store.listEvents();
    res.json(
      computeMastery({
        skills: deps.getSkills(),
        lessons: deps.getLessons(),
        exercises: deps.getExercises(),
        events,
        revisionFlags: store.getRevisionFlags(),
        now: new Date(),
        interviewWeakSkills: weakSkills(events),
      }),
    );
  });

  r.post('/mastery/revision', (req, res) => {
    const p = RevisionBody.safeParse(req.body);
    if (!p.success) return bad(res, 'Invalid revision request', p.error.issues);
    store.setRevisionFlag(p.data.skillId, p.data.language, p.data.flag);
    res.status(204).end();
  });

  r.get('/backup', (_req, res) => {
    res.setHeader('Content-Disposition', 'attachment; filename="academy-backup.json"');
    res.json(store.exportBackup());
  });

  // Body: { confirm: true, backup: <export> } (or the export itself with confirm:true merged in)
  r.post('/backup', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (body.confirm !== true) return bad(res, 'Import replaces all progress; send { confirm: true }');
    const p = BackupSchema.safeParse(body.backup ?? body);
    if (!p.success) return bad(res, 'Invalid backup payload', p.error.issues);
    store.importBackup(p.data);
    res.json({ ok: true, events: p.data.events.length });
  });

  r.post('/progress/reset', (req, res) => {
    if (!ConfirmBody.safeParse(req.body).success) return bad(res, 'Reset requires { confirm: true }');
    store.reset();
    res.status(204).end();
  });

  // JSON parse errors / oversized bodies -> 4xx JSON instead of an HTML 500
  r.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const e = err as { status?: number; type?: string };
    if (e && typeof e.status === 'number' && e.status >= 400 && e.status < 500)
      return res.status(e.status).json({ error: e.type === 'entity.parse.failed' ? 'Malformed JSON body' : 'Bad request' });
    next(err);
  });
  return r;
}
