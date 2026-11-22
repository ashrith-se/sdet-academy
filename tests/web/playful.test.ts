import { describe, it, expect } from 'vitest';
import { KIND_LABEL, celebrationXp, nextMission, questSteps, questXp } from '../../src/web/playful.js';
import { XP_RULES, exerciseXp, lessonXpAvailable } from '../../src/shared/xp.js';
import { XP_RULES as ENGINE_RULES } from '../../src/server/engagement/engine.js';
import type { AttemptRecord, LessonMeta } from '../../src/shared/schemas.js';

const att = (exerciseId: string, validated: boolean, lang: 'js' | 'ts' = 'js'): AttemptRecord => ({ exerciseId, language: lang, at: '2026-01-01T00:00:00Z', status: 'passed', validated, hintsUsed: 0, durationMs: 1 });
const lesson = (id: string, prerequisites: string[] = []): LessonMeta => ({ id, title: id, stage: 0, section: 's', languages: ['js'], prerequisites, skills: [], minutes: 10, depth: 'hands-on', exerciseIds: [] });

describe('playful layer', () => {
  it('uses the very same XP numbers as the engagement engine', () => {
    expect(ENGINE_RULES).toBe(XP_RULES);
    expect(exerciseXp('guided', true)).toBe(20);
    expect(exerciseXp('challenge', false)).toBe(30);
    expect(lessonXpAvailable(['guided', 'debug', 'challenge'], true)).toBe(20 + 30 + 40 + 20 + 15);
  });

  it('gives friendly names to the three exercise kinds', () => {
    expect(KIND_LABEL).toEqual({ guided: 'Quick win', debug: 'Debug mission', challenge: 'Boss challenge' });
  });

  it('quest steps are done only from validated evidence in the right language', () => {
    const steps = questSteps({ id: 'l', quizId: 'q', exerciseIds: ['a', 'b'] }, [{ id: 'a', kind: 'guided' }, { id: 'b', kind: 'debug' }], [att('a', true), att('b', false), att('b', true, 'ts')], 'js', false);
    expect(steps.map((s) => [s.key, s.done])).toEqual([['a', true], ['b', false], ['quiz', false], ['complete', false]]);
  });

  it('celebrates XP only the first time an exercise is validated', () => {
    expect(celebrationXp('debug', 0, false)).toBe(30);
    expect(celebrationXp('debug', 2, false)).toBe(20);
    expect(celebrationXp('debug', 0, true)).toBe(0);
    expect(questXp([{ kind: 'guided' }], false)).toBe(20 + 15);
  });

  it('next mission respects prerequisites and skips finished lessons', () => {
    const ls = [lesson('a'), lesson('b', ['a']), lesson('c', ['b'])];
    expect(nextMission(ls, new Set())?.id).toBe('a');
    expect(nextMission(ls, new Set(['a']))?.id).toBe('b');
    expect(nextMission(ls, new Set(['a', 'b', 'c']))).toBeNull();
  });
});
