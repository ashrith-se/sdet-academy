import type { QuizCheckResult, QuizPublic } from '../shared/schemas.js';

export type PublicQuestion = QuizPublic['questions'][number];
export type QuestionResult = QuizCheckResult['results'][number];

const CELEBRATE = ['Correct! Nicely reasoned.', 'Yes, that is right.', 'Spot on.', 'Exactly right.', 'Correct, well spotted.'];

/** Deterministic variety (same question always gets the same line, which keeps tests and screen readers stable). */
function pick<T>(items: T[], seed: string): T {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return items[h % items.length]!;
}

export interface QuestionFeedback {
  correct: boolean;
  headline: string;
  explanation: string;
  /** teaching notes for wrong options the learner picked */
  notes: { index: number; option: string; text: string }[];
  /** correct options the learner missed (multi) */
  missed: number[];
  /** wrong options the learner picked */
  extra: number[];
  correctAnswer: number[];
}

export function questionFeedback(q: PublicQuestion, picks: number[], r: QuestionResult): QuestionFeedback {
  const extra = picks.filter((p) => !r.correctAnswer.includes(p)).sort((a, b) => a - b);
  const missed = r.correctAnswer.filter((c) => !picks.includes(c)).sort((a, b) => a - b);
  const notes = extra.flatMap((i) => (r.optionNotes[String(i)] ? [{ index: i, option: q.options[i] ?? '', text: r.optionNotes[String(i)]! }] : []));
  return {
    correct: r.correct,
    headline: r.correct ? pick(CELEBRATE, q.id) : 'Good attempt, here is why...',
    explanation: r.explanation,
    notes,
    missed,
    extra,
    correctAnswer: r.correctAnswer,
  };
}

export interface QuizResultCard {
  headline: string;
  meaning: string;
  nextStep: string;
  caveat: string;
}

export function quizResultCard(scorePct: number, correct: number, total: number): QuizResultCard {
  const caveat = 'A quiz alone never makes a skill "mastered". Mastery comes from validated practice: exercises that really run.';
  if (scorePct >= 100) {
    return { headline: `Perfect score: ${correct}/${total}`, meaning: 'You understood every idea in this quiz.', nextStep: 'Put it to work: validate the exercises for this lesson.', caveat };
  }
  if (scorePct >= 80) {
    return { headline: `Strong result: ${correct}/${total} (${scorePct}%)`, meaning: 'You have the main ideas. The misses are worth a second look.', nextStep: 'Re-read the explanations for the ones you missed, then try the exercises.', caveat };
  }
  if (scorePct >= 50) {
    return { headline: `Solid start: ${correct}/${total} (${scorePct}%)`, meaning: 'Some ideas have landed and some need another pass, which is normal.', nextStep: 'Revisit the lesson sections behind the questions you missed, then retake the quiz.', caveat };
  }
  return { headline: `Good first pass: ${correct}/${total} (${scorePct}%)`, meaning: 'This is useful information: it shows exactly where to focus.', nextStep: 'Go back through the lesson and its examples, then try the quiz again. Retakes are free.', caveat };
}

/** Selection state helper: radio replaces, checkbox toggles. */
export function togglePick(type: 'single' | 'multi', current: number[], index: number): number[] {
  if (type === 'single') return [index];
  return current.includes(index) ? current.filter((i) => i !== index) : [...current, index].sort((a, b) => a - b);
}
