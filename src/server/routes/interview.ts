import express from 'express';
import { z } from 'zod';
import { InterviewArea, InterviewBand, type InterviewQuestion, type LessonMeta, type MockDef } from '../../shared/schemas.js';
import type { Store, StoredEvent } from '../persistence/index.js';
import { pickMockQuestions, summarise, toPublic, type AnswerResult } from '../interview/logic.js';
import type { LibraryStore } from '../content/interview.js';

const ID = /^[a-z0-9-]+$/;
const sameSet = (a: number[], b: number[]) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

const CheckBody = z.object({ answer: z.array(z.number().int().min(0)).min(1).max(20) });
const RevealBody = z.object({ attempt: z.string().max(10_000) });
const RateBody = z.object({ rating: z.enum(['good', 'partial', 'missed']) });
const MockAnswer = z.object({
  questionId: z.string(),
  answer: z.array(z.number().int().min(0)).max(20).optional(), // choice
  rating: z.enum(['good', 'partial', 'missed']).optional(), // open (already revealed and self-rated)
});
const CompleteBody = z.object({
  durationSec: z.number().int().min(0).max(86_400),
  timedOut: z.boolean(),
  answers: z.array(MockAnswer).max(100),
  roundAttempted: z.boolean(),
  verbalChecked: z.number().int().min(0).max(100),
});

export type InterviewDeps = {
  store: Store;
  getQuestions(): InterviewQuestion[];
  getMocks(): MockDef[];
  getLessons(): LessonMeta[];
  now?: () => Date;
};

const SELF: Record<'good' | 'partial' | 'missed', AnswerResult> = { good: 'self-good', partial: 'self-partial', missed: 'self-missed' };

export function interviewRouter(deps: InterviewDeps): express.Router {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());
  const r = express.Router();
  r.use(express.json({ limit: '100kb' }));
  const bad = (res: express.Response, msg: string, details?: unknown) => res.status(400).json({ error: msg, details });
  const find = (id: string) => (ID.test(id) ? deps.getQuestions().find((q) => q.id === id) : undefined);

  // Server memory only: which open questions were revealed, and whether a real attempt came first.
  const revealed = new Map<string, { attempted: boolean }>();
  // Mocks that were started (so complete cannot be called for a mock that never ran).
  const started = new Map<string, { startedAt: string; questionIds: string[] }>();

  const answerEvent = (q: InterviewQuestion, result: AnswerResult, attemptedBeforeReveal: boolean) =>
    store.addEvent({ type: 'interview-answer', questionId: q.id, area: q.area, band: q.band, skills: q.skills, result, attemptedBeforeReveal });

  r.get('/interview/questions', (req, res) => {
    const { area, band } = req.query;
    if (area !== undefined && !InterviewArea.safeParse(area).success) return bad(res, 'Unknown area');
    if (band !== undefined && !InterviewBand.safeParse(band).success) return bad(res, 'Unknown band');
    const all = deps.getQuestions();
    const counts: Record<string, number> = {};
    for (const q of all) counts[q.area] = (counts[q.area] ?? 0) + 1;
    const list = all.filter((q) => (area === undefined || q.area === area) && (band === undefined || q.band === band));
    res.json({ total: list.length, bankSize: all.length, counts, questions: list.map(toPublic) });
  });

  r.post('/interview/questions/:id/check', (req, res) => {
    const q = find(req.params.id);
    if (!q) return void res.status(404).json({ error: 'question not found' });
    if (q.kind !== 'choice') return bad(res, 'Only choice questions can be checked. Open questions use reveal and rate.');
    const p = CheckBody.safeParse(req.body);
    if (!p.success) return bad(res, 'Send { answer: number[] }', p.error.issues);
    if (p.data.answer.some((i) => i >= q.options!.length)) return bad(res, 'Answer index out of range');
    if (!q.multi && p.data.answer.length !== 1) return bad(res, 'Pick exactly one option');
    const correct = sameSet(p.data.answer, q.answer!);
    answerEvent(q, correct ? 'correct' : 'incorrect', true);
    res.json({ correct, correctAnswer: q.answer, explanation: q.explanation, optionNotes: q.optionNotes ?? {} });
  });

  r.post('/interview/questions/:id/reveal', (req, res) => {
    const q = find(req.params.id);
    if (!q) return void res.status(404).json({ error: 'question not found' });
    if (q.kind !== 'open') return bad(res, 'Only open questions can be revealed. Choice questions use check.');
    const p = RevealBody.safeParse(req.body);
    if (!p.success) return bad(res, 'Send { attempt: string }', p.error.issues);
    // Attempt before reveal is enforced here, not only in the UI: an empty attempt gets no model answer.
    if (p.data.attempt.trim().length === 0) return bad(res, 'Write your own answer first. The model answer is shown after you try.');
    revealed.set(q.id, { attempted: true });
    res.json({
      keyPoints: q.keyPoints,
      modelAnswer: q.modelAnswer,
      commonMistakes: q.commonMistakes ?? [],
      followUps: q.followUps ?? [],
      attemptedBeforeReveal: revealed.get(q.id)!.attempted,
    });
  });

  r.post('/interview/questions/:id/rate', (req, res) => {
    const q = find(req.params.id);
    if (!q) return void res.status(404).json({ error: 'question not found' });
    if (q.kind !== 'open') return bad(res, 'Only open questions are self-rated.');
    const p = RateBody.safeParse(req.body);
    if (!p.success) return bad(res, 'Send { rating: good | partial | missed }', p.error.issues);
    const rev = revealed.get(q.id);
    if (!rev) return bad(res, 'Reveal the model answer first, then rate yourself.');
    revealed.delete(q.id); // one rating per reveal
    answerEvent(q, SELF[p.data.rating], rev.attempted);
    res.json({ recorded: true, result: SELF[p.data.rating], selfRated: true });
  });

  r.get('/interview/summary', (_req, res) => res.json(summarise(store.listEvents(), deps.getQuestions())));

  r.get('/interview/mocks', (_req, res) => {
    const mocks = deps.getMocks().map((m) => ({ id: m.id, band: m.band, title: m.title, minutes: m.minutes, questionCount: m.questionCount, roundLessonId: m.roundLessonId }));
    res.json({ mocks });
  });

  r.post('/interview/mocks/:id/start', (req, res) => {
    const mock = ID.test(req.params.id) ? deps.getMocks().find((m) => m.id === req.params.id) : undefined;
    if (!mock) return void res.status(404).json({ error: 'mock not found' });
    const picked = pickMockQuestions(mock, deps.getQuestions(), store.listEvents());
    const startedAt = now().toISOString();
    started.set(mock.id, { startedAt, questionIds: picked.map((q) => q.id) });
    res.json({
      mockId: mock.id,
      title: mock.title,
      band: mock.band,
      startedAt,
      deadlineSec: mock.minutes * 60,
      questions: picked.map(toPublic),
      roundLessonId: mock.roundLessonId,
      verbal: mock.verbal,
    });
  });

  r.post('/interview/mocks/:id/complete', (req, res) => {
    const mock = ID.test(req.params.id) ? deps.getMocks().find((m) => m.id === req.params.id) : undefined;
    if (!mock) return void res.status(404).json({ error: 'mock not found' });
    const run = started.get(mock.id);
    if (!run) return void res.status(409).json({ error: 'This mock was not started. Start it first.' });
    const p = CompleteBody.safeParse(req.body);
    if (!p.success) return bad(res, 'Invalid mock result', p.error.issues);
    const b = p.data;
    if (b.verbalChecked > mock.verbal.keyPoints.length) return bad(res, 'More key points ticked than exist');
    const all = deps.getQuestions();
    const seen = new Set<string>();
    for (const a of b.answers) {
      if (!run.questionIds.includes(a.questionId)) return bad(res, `Question ${a.questionId} is not part of this mock`);
      if (seen.has(a.questionId)) return bad(res, `Duplicate answer for ${a.questionId}`);
      seen.add(a.questionId);
      const q = all.find((x) => x.id === a.questionId)!;
      if (q.kind === 'choice' && a.answer && (a.answer.some((i) => i >= q.options!.length) || (!q.multi && a.answer.length !== 1))) return bad(res, `Invalid answer for ${a.questionId}`);
    }
    // Choice answers are marked here. Open answers were revealed and self-rated through /rate (already recorded).
    let answered = 0;
    let correct = 0;
    const results: { questionId: string; kind: 'choice' | 'open'; correct?: boolean; correctAnswer?: number[]; explanation: string; selfRating?: string }[] = [];
    for (const id of run.questionIds) {
      const q = all.find((x) => x.id === id)!;
      const a = b.answers.find((x) => x.questionId === id);
      if (q.kind === 'choice') {
        if (a?.answer && a.answer.length > 0) {
          const ok = sameSet(a.answer, q.answer!);
          answered++;
          if (ok) correct++;
          answerEvent(q, ok ? 'correct' : 'incorrect', true);
          results.push({ questionId: id, kind: 'choice', correct: ok, correctAnswer: q.answer, explanation: q.explanation });
        } else results.push({ questionId: id, kind: 'choice', correctAnswer: q.answer, explanation: q.explanation });
      } else if (a?.rating) {
        answered++;
        if (a.rating === 'good') correct++;
        results.push({ questionId: id, kind: 'open', selfRating: a.rating, explanation: q.modelAnswer ?? '' });
      } else results.push({ questionId: id, kind: 'open', explanation: q.modelAnswer ?? '' });
    }
    // The coding round counts only when a real attempt on one of its exercises exists after the mock started.
    const round = deps.getLessons().find((l) => l.id === mock.roundLessonId);
    const roundExercises = new Set(round?.exerciseIds ?? []);
    const attemptedAfterStart = store
      .listEvents()
      .some((e: StoredEvent) => e.type === 'attempt' && roundExercises.has(e.attempt.exerciseId) && Date.parse(e.at) >= Date.parse(run.startedAt));
    const roundAttempted = b.roundAttempted && attemptedAfterStart;
    const event = {
      type: 'mock-interview' as const,
      mockId: mock.id,
      band: mock.band,
      durationSec: b.durationSec,
      timedOut: b.timedOut,
      questions: { answered, correct, total: run.questionIds.length },
      roundAttempted,
      verbal: { pointsChecked: b.verbalChecked, pointsTotal: mock.verbal.keyPoints.length },
    };
    store.addEvent(event);
    started.delete(mock.id);
    res.json({ recorded: true, ...event, results, selfRatedNote: 'Open questions and the spoken part are marked by you, not by the app.' });
  });

  r.use(jsonErrors);
  return r;
}

function jsonErrors(err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) {
  const e = err as { status?: number; type?: string };
  if (e && typeof e.status === 'number' && e.status >= 400 && e.status < 500)
    return void res.status(e.status).json({ error: e.type === 'entity.parse.failed' ? 'Malformed JSON body' : 'Bad request' });
  next(err);
}

export type ReadinessDeps = { compute(): unknown };
export function readinessRouter(deps: ReadinessDeps): express.Router {
  const r = express.Router();
  r.get('/readiness', (_req, res) => res.json(deps.compute()));
  return r;
}

export function libraryRouter(deps: { getLibrary(): LibraryStore }): express.Router {
  const r = express.Router();
  r.get('/library', (req, res) => {
    const lib = deps.getLibrary();
    if (req.query.text === '1') {
      // Used by the client-side search so it can look inside entry text.
      const collections = lib.index.collections.map((c) => ({ ...c, entries: c.entries.map((m) => ({ ...m, text: lib.entry(m.id)?.markdown ?? '' })) }));
      return void res.json({ ...lib.index, collections });
    }
    res.json(lib.index);
  });
  r.get('/library/:id', (req, res) => {
    const e = ID.test(req.params.id) ? deps.getLibrary().entry(req.params.id) : undefined;
    if (!e) return void res.status(404).json({ error: 'library entry not found' });
    res.json(e);
  });
  return r;
}
