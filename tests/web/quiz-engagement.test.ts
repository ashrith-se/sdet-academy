import { describe, expect, it } from 'vitest';
import { questionFeedback, quizResultCard, togglePick, type PublicQuestion, type QuestionResult } from '../../src/web/quiz.js';
import { groupAchievements, levelUp, newlyEarned, progressPct, tzOffsetMinutes } from '../../src/web/engagement.js';
import { exerciseProgress } from '../../src/web/progress.js';
import type { AchievementStatus, EngagementSummary } from '../../src/shared/engagement.js';
import type { AttemptRecord } from '../../src/shared/schemas.js';

const q: PublicQuestion = { id: 'q1', type: 'single', prompt: 'p', options: ['one', 'two', 'three'] };
const res = (o: Partial<QuestionResult>): QuestionResult => ({ questionId: 'q1', correct: false, correctAnswer: [1], explanation: 'because', optionNotes: {}, ...o });

describe('questionFeedback', () => {
  it('correct: celebrates and keeps the explanation', () => {
    const f = questionFeedback(q, [1], res({ correct: true }));
    expect(f.correct).toBe(true);
    expect(f.headline).not.toMatch(/Good attempt/);
    expect(f.explanation).toBe('because');
    expect(f.notes).toEqual([]);
  });
  it('wrong: encouraging copy, option note for the chosen wrong option, right answer exposed', () => {
    const f = questionFeedback(q, [0], res({ optionNotes: { '0': 'Tempting, but no.', '2': 'unrelated' } }));
    expect(f.headline).toBe('Good attempt, here is why...');
    expect(f.notes).toEqual([{ index: 0, option: 'one', text: 'Tempting, but no.' }]);
    expect(f.correctAnswer).toEqual([1]);
    expect(f.extra).toEqual([0]);
  });
  it('multi: reports missed and extra picks', () => {
    const f = questionFeedback({ ...q, type: 'multi' }, [0, 1], res({ correctAnswer: [1, 2] }));
    expect(f.missed).toEqual([2]);
    expect(f.extra).toEqual([0]);
  });
  it('is deterministic per question id', () => {
    expect(questionFeedback(q, [1], res({ correct: true })).headline).toBe(questionFeedback(q, [1], res({ correct: true })).headline);
  });
});

describe('quizResultCard', () => {
  it('always says a quiz alone does not make a skill mastered', () => {
    for (const s of [0, 40, 60, 80, 100]) expect(quizResultCard(s, 1, 5).caveat).toMatch(/never makes a skill "mastered"/);
  });
  it('scales the message with the score', () => {
    expect(quizResultCard(100, 5, 5).headline).toMatch(/Perfect/);
    expect(quizResultCard(80, 4, 5).headline).toMatch(/Strong/);
    expect(quizResultCard(60, 3, 5).headline).toMatch(/Solid/);
    expect(quizResultCard(20, 1, 5).headline).toMatch(/Good first pass/);
  });
});

describe('togglePick', () => {
  it('radio replaces, checkbox toggles', () => {
    expect(togglePick('single', [0], 2)).toEqual([2]);
    expect(togglePick('multi', [0], 2)).toEqual([0, 2]);
    expect(togglePick('multi', [0, 2], 0)).toEqual([2]);
  });
});

const ach = (id: string, o: Partial<AchievementStatus> = {}): AchievementStatus => ({
  id, title: id, description: '', tier: 'bronze', hidden: false, earned: false, earnedAt: null, progress: { current: 0, target: 1 }, ...o,
});
const summary = (achievements: AchievementStatus[], level = 1): EngagementSummary =>
  ({ xp: { level }, achievements }) as unknown as EngagementSummary;

describe('engagement helpers', () => {
  it('newlyEarned compares before and after; the first load announces nothing', () => {
    const before = summary([ach('a', { earned: true }), ach('b')]);
    const after = summary([ach('a', { earned: true }), ach('b', { earned: true }), ach('c')]);
    expect(newlyEarned(before, after).map((a) => a.id)).toEqual(['b']);
    expect(newlyEarned(null, after)).toEqual([]);
    expect(newlyEarned(after, after)).toEqual([]);
  });
  it('levelUp', () => {
    expect(levelUp(summary([], 1), summary([], 2))).toBe(2);
    expect(levelUp(summary([], 2), summary([], 2))).toBeNull();
    expect(levelUp(null, summary([], 3))).toBeNull();
  });
  it('progressPct is clamped and null-safe', () => {
    expect(progressPct(null)).toBe(0);
    expect(progressPct({ current: 1, target: 4 })).toBe(25);
    expect(progressPct({ current: 9, target: 4 })).toBe(100);
    expect(progressPct({ current: 1, target: 0 })).toBe(0);
  });
  it('groupAchievements puts hidden locked ones last and nearest first', () => {
    const g = groupAchievements([
      ach('far', { progress: { current: 1, target: 10 } }),
      ach('secret', { hidden: true, progress: null }),
      ach('near', { progress: { current: 4, target: 5 } }),
      ach('old', { earned: true, earnedAt: '2026-01-01T00:00:00Z' }),
      ach('new', { earned: true, earnedAt: '2026-02-01T00:00:00Z' }),
    ]);
    expect(g.earned.map((a) => a.id)).toEqual(['new', 'old']);
    expect(g.locked.map((a) => a.id)).toEqual(['near', 'far', 'secret']);
  });
  it('tzOffsetMinutes is minutes east of UTC', () => {
    expect(Math.abs(tzOffsetMinutes(new Date()))).toBeLessThanOrEqual(14 * 60);
    expect(tzOffsetMinutes({ getTimezoneOffset: () => -120 } as Date)).toBe(120);
    expect(tzOffsetMinutes({ getTimezoneOffset: () => 300 } as Date)).toBe(-300);
    expect(Object.is(tzOffsetMinutes({ getTimezoneOffset: () => 0 } as Date), 0)).toBe(true);
  });
  it('exerciseProgress reflects real attempts per language', () => {
    const at = (validated: boolean, language: 'js' | 'ts' = 'js'): AttemptRecord => ({ exerciseId: 'e', language, at: 'x', status: 'passed', validated, hintsUsed: 0, durationMs: 1 });
    expect(exerciseProgress([], 'e', 'js')).toBe('not-tried');
    expect(exerciseProgress([at(false)], 'e', 'js')).toBe('attempted');
    expect(exerciseProgress([at(false), at(true)], 'e', 'js')).toBe('validated');
    expect(exerciseProgress([at(true, 'ts')], 'e', 'js')).toBe('not-tried');
  });
});
