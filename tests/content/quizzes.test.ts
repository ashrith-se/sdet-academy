import { describe, it, expect } from 'vitest';
import type { Quiz } from '../../src/shared/schemas.js';
import { checkQuiz } from '../../src/server/routes/quizzes.js';

const quiz: Quiz = {
  id: 'q', lessonId: 'l', title: 'Q', skills: ['javascript'],
  questions: [
    { id: 'a', type: 'single', prompt: 'p', options: ['x', 'y', 'z'], answer: [1], explanation: 'because y', optionNotes: { '0': 'x is tempting because...' } },
    { id: 'b', type: 'multi', prompt: 'p', options: ['x', 'y', 'z'], answer: [0, 2], explanation: 'x and z' },
  ],
};

describe('quiz scoring', () => {
  it('scores over all questions so skipping cannot inflate the score, and always returns the explanation', () => {
    const r = checkQuiz(quiz, { a: [1] });
    expect(r.scorePct).toBe(50);
    expect(r.answered).toBe(1);
    expect(r.results[0]).toMatchObject({ correct: true, explanation: 'because y' });
  });
  it('multi-answer needs the exact set, in any order', () => {
    expect(checkQuiz(quiz, { b: [2, 0] }).results[0]?.correct).toBe(true);
    expect(checkQuiz(quiz, { b: [0] }).results[0]?.correct).toBe(false);
  });
  it('wrong answers still teach: option notes and the correct answer come back', () => {
    const r = checkQuiz(quiz, { a: [0] }).results[0]!;
    expect(r.correct).toBe(false);
    expect(r.correctAnswer).toEqual([1]);
    expect(r.optionNotes['0']).toContain('tempting');
  });
});
