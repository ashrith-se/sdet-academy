import { describe, expect, it } from 'vitest';
import type { AttemptRecord, LessonMeta, SkillStatus } from '../../src/shared/schemas.js';
import {
  canCompleteLesson,
  completedSet,
  continueLearning,
  failedAttempts,
  lessonStatus,
  outcomeOf,
  sectionProgress,
  skillsNeedingPractice,
  solutionUnlocked,
  suggestNext,
  type ProgressData,
} from '../../src/web/progress.js';

const lesson = (id: string, o: Partial<LessonMeta> = {}): LessonMeta => ({
  id, title: id, stage: 0, section: 'getting-started', languages: ['js', 'ts'], prerequisites: [], skills: [],
  minutes: 5, depth: 'hands-on', exerciseIds: [], ...o,
});
const att = (exerciseId: string, o: Partial<AttemptRecord> = {}): AttemptRecord => ({
  exerciseId, language: 'js', at: '2026-01-01T00:00:00Z', status: 'passed', validated: false, hintsUsed: 0, durationMs: 1, ...o,
});
const prog = (o: Partial<ProgressData> = {}): ProgressData => ({ attempts: [], completedLessons: [], viewedLessons: [], ...o });

describe('suggestNext', () => {
  const L = [lesson('a'), lesson('b', { prerequisites: ['a'] }), lesson('c', { prerequisites: ['b'] })];
  it('suggests first lesson with no prerequisites', () => {
    expect(suggestNext(L, prog(), 'js')?.id).toBe('a');
  });
  it('advances when prerequisites complete', () => {
    expect(suggestNext(L, prog({ completedLessons: [{ lessonId: 'a', language: 'js' }] }), 'js')?.id).toBe('b');
  });
  it('does not unlock via the other language', () => {
    const p = prog({ completedLessons: [{ lessonId: 'a', language: 'ts' }] });
    expect(suggestNext(L, p, 'js')?.id).toBe('a');
  });
  it('shared completion counts for both', () => {
    const p = prog({ completedLessons: [{ lessonId: 'a', language: 'shared' }] });
    expect(completedSet(p, 'ts').has('a')).toBe(true);
  });
  it('skips outlines, language-mismatched and blocked lessons', () => {
    const ls = [lesson('o', { depth: 'outline' }), lesson('t', { languages: ['ts'] }), lesson('z', { prerequisites: ['missing'] })];
    expect(suggestNext(ls, prog(), 'js')).toBeNull();
  });
  it('returns null when all complete', () => {
    const p = prog({ completedLessons: L.map((l) => ({ lessonId: l.id, language: 'js' as const })) });
    expect(suggestNext(L, p, 'js')).toBeNull();
  });
});

describe('continueLearning / status', () => {
  const L = [lesson('a', { exerciseIds: ['ex-a'] }), lesson('b', { exerciseIds: ['ex-b'] })];
  it('prefers most recent attempt', () => {
    const p = prog({ attempts: [att('ex-a', { at: '2026-01-01T00:00:00Z' }), att('ex-b', { at: '2026-02-01T00:00:00Z' })] });
    expect(continueLearning(L, p, 'js')?.id).toBe('b');
  });
  it('falls back to last viewed incomplete lesson', () => {
    expect(continueLearning(L, prog({ viewedLessons: ['a', 'b'] }), 'js')?.id).toBe('b');
    expect(continueLearning(L, prog(), 'js')).toBeNull();
  });
  it('computes status', () => {
    expect(lessonStatus(L[0]!, prog(), 'js')).toBe('not-started');
    expect(lessonStatus(L[0]!, prog({ viewedLessons: ['a'] }), 'js')).toBe('in-progress');
    expect(lessonStatus(L[0]!, prog({ completedLessons: [{ lessonId: 'a', language: 'js' }] }), 'js')).toBe('complete');
  });
});

describe('sectionProgress', () => {
  it('counts per section for language', () => {
    const L = [lesson('a'), lesson('b'), lesson('c', { section: 'web-foundations' }), lesson('d', { languages: ['ts'] })];
    const r = sectionProgress(L, prog({ completedLessons: [{ lessonId: 'a', language: 'js' }] }), 'js');
    expect(r).toEqual([
      { section: 'getting-started', total: 2, done: 1, pct: 50 },
      { section: 'web-foundations', total: 1, done: 0, pct: 0 },
    ]);
  });
});

describe('exercise gating', () => {
  const l = lesson('a', { exerciseIds: ['e1', 'e2'] });
  it('requires all exercises validated', () => {
    expect(canCompleteLesson(l, [att('e1', { validated: true })], 'js')).toBe(false);
    expect(canCompleteLesson(l, [att('e1', { validated: true }), att('e2', { validated: true })], 'js')).toBe(true);
    expect(canCompleteLesson(l, [att('e1', { validated: true }), att('e2', { validated: true, language: 'ts' })], 'js')).toBe(false);
  });
  it('passing is not validated; lessons with no exercises are not auto-completable', () => {
    expect(canCompleteLesson(l, [att('e1'), att('e2')], 'js')).toBe(false);
    expect(canCompleteLesson(lesson('x'), [], 'js')).toBe(false);
  });
  it('solution unlock threshold', () => {
    expect(failedAttempts([att('e1'), att('e1', { validated: true }), att('e1')], 'e1', 'js')).toBe(2);
    expect(solutionUnlocked(1)).toBe(false);
    expect(solutionUnlocked(2)).toBe(true);
  });
  it('outcomeOf distinguishes validated from passed', () => {
    expect(outcomeOf({ status: 'passed', validated: true })).toBe('validated');
    expect(outcomeOf({ status: 'passed', validated: false })).toBe('passed');
    expect(outcomeOf({ status: 'timeout', validated: false })).toBe('timeout');
  });
});

describe('skillsNeedingPractice', () => {
  const s = (skillId: string, o: Partial<SkillStatus>): SkillStatus => ({
    skillId, language: 'js', state: 'learning', reason: '', lastPracticedAt: null, revisionFlag: false, ...o,
  });
  it('filters by language/state and sorts flagged first', () => {
    const r = skillsNeedingPractice(
      [
        s('a', { state: 'practising' }),
        s('b', { state: 'mastered', revisionFlag: true }),
        s('c', { language: 'ts' }),
        s('d', { state: 'competent' }),
        s('e', { language: 'shared', state: 'learning' }),
      ],
      'js',
    );
    expect(r.map((x) => x.skillId)).toEqual(['b', 'e', 'a']);
  });
});
