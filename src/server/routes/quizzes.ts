import express from 'express';
import { QuizCheckRequest, type Quiz, type QuizCheckResult, type QuizPublic } from '../../shared/schemas.js';
import type { Store } from '../persistence/index.js';

const ID = /^[a-z0-9-]+$/;
const sameSet = (a: number[], b: number[]) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

/** Pure scoring so it can be unit-tested. Unanswered questions are simply not in `results`. */
export function checkQuiz(quiz: Quiz, answers: Record<string, number[]>): QuizCheckResult {
  const results: QuizCheckResult['results'] = [];
  for (const q of quiz.questions) {
    const given = answers[q.id];
    if (!given) continue;
    results.push({
      questionId: q.id,
      correct: sameSet(given, q.answer),
      correctAnswer: q.answer,
      explanation: q.explanation,
      optionNotes: q.optionNotes ?? {},
    });
  }
  const correct = results.filter((r) => r.correct).length;
  // Score is over ALL questions: skipping cannot inflate it.
  return { scorePct: Math.round((correct / quiz.questions.length) * 100), answered: results.length, total: quiz.questions.length, results };
}

export function quizRouter(deps: { store: Store; getQuiz(id: string): Quiz | undefined; getPublic(id: string): QuizPublic | undefined }): express.Router {
  const r = express.Router();
  r.get('/quizzes/:id', (req, res) => {
    const q = ID.test(req.params.id) ? deps.getPublic(req.params.id) : undefined;
    if (!q) return void res.status(404).json({ error: 'quiz not found' });
    res.json(q);
  });
  r.post('/quizzes/:id/check', (req, res) => {
    const quiz = ID.test(req.params.id) ? deps.getQuiz(req.params.id) : undefined;
    if (!quiz) return void res.status(404).json({ error: 'quiz not found' });
    const p = QuizCheckRequest.safeParse(req.body);
    if (!p.success) return void res.status(400).json({ error: 'invalid request', issues: p.error.issues });
    for (const [qid, picks] of Object.entries(p.data.answers)) {
      const q = quiz.questions.find((x) => x.id === qid);
      if (!q || picks.some((i) => i >= q.options.length)) return void res.status(400).json({ error: `invalid answer for ${qid}` });
    }
    const result = checkQuiz(quiz, p.data.answers);
    // Evidence is recorded only when the learner finished every question.
    if (p.data.final && result.answered === result.total) {
      deps.store.addEvent({ type: 'quiz', quizId: quiz.id, scorePct: result.scorePct, skills: quiz.skills });
    }
    res.json(result);
  });
  return r;
}
