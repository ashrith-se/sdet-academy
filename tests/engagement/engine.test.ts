import { describe, it, expect } from 'vitest';
import { computeEngagement, levelForXp, xpForLevel, localDayIndex, type EngagementInput } from '../../src/server/engagement/engine.js';
import type { AchievementDef } from '../../src/shared/engagement.js';
import type { ExerciseDef, LessonMeta, SkillStatus } from '../../src/shared/schemas.js';
import type { StoredEvent } from '../../src/server/persistence/index.js';

const NOW = new Date('2026-06-10T12:00:00Z');
let n = 0;
const att = (
  exerciseId: string,
  at: string,
  o: { validated?: boolean; hints?: number; language?: 'js' | 'ts'; status?: 'passed' | 'failed' } = {},
): StoredEvent => ({
  type: 'attempt',
  at,
  id: ++n,
  attempt: {
    exerciseId,
    language: o.language ?? 'js',
    at,
    status: o.status ?? ((o.validated ?? true) ? 'passed' : 'failed'),
    validated: o.validated ?? true,
    hintsUsed: o.hints ?? 0,
    durationMs: 1,
  },
});
const quiz = (quizId: string, scorePct: number, at: string): StoredEvent => ({ type: 'quiz', quizId, scorePct, skills: [], at, id: ++n });
const done = (lessonId: string, at: string, language: 'js' | 'ts' | 'shared' = 'js'): StoredEvent => ({ type: 'lesson-complete', lessonId, language, at, id: ++n });
const viewed = (lessonId: string, at: string): StoredEvent => ({ type: 'lesson-viewed', lessonId, language: 'js', at, id: ++n });

const ex = (id: string, kind: ExerciseDef['kind'], mutants: string[] = []): ExerciseDef => ({
  id, title: id, kind, lessonId: 'l1', languages: ['js', 'ts'], instructions: '', skills: [], hints: [], learnerFile: {}, mutants, timeoutMs: 1, mode: 'node',
});
const exercises = [ex('g1', 'guided'), ex('d1', 'debug'), ex('c1', 'challenge', ['m1', 'm2']), ex('c2', 'challenge')];
const lesson = (id: string, stage: number): LessonMeta => ({
  id, title: id, stage, section: 's', languages: ['js', 'ts'], prerequisites: [], skills: [], minutes: 5, depth: 'hands-on', exerciseIds: [],
});
const lessons = [lesson('l1', 0), lesson('l2', 0), lesson('l3', 1)];
const def = (id: string, criteria: AchievementDef['criteria'], hidden?: boolean): AchievementDef => ({
  id, title: id, description: id + ' d', tier: 'bronze', criteria, ...(hidden ? { hidden } : {}),
});
const run = (events: StoredEvent[], extra: Partial<EngagementInput> = {}) =>
  computeEngagement({ events, mastery: [], lessons, exercises, achievements: [], now: NOW, tzOffsetMinutes: 0, ...extra });
const byId = (s: ReturnType<typeof run>, id: string) => s.achievements.find((a) => a.id === id)!;

describe('xp and levels', () => {
  it('level curve', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(50);
    expect(xpForLevel(3)).toBe(150);
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(49)).toBe(1);
    expect(levelForXp(50)).toBe(2);
    expect(levelForXp(149)).toBe(2);
    expect(levelForXp(150)).toBe(3);
    expect(levelForXp(10_000)).toBe(20);
  });
  it('awards by kind with hint-free bonus', () => {
    const s = run([
      att('g1', '2026-06-10T01:00:00Z'), // 10 + 10
      att('d1', '2026-06-10T02:00:00Z', { hints: 1 }), // 20
      att('c1', '2026-06-10T03:00:00Z'), // 30 + 10
    ]);
    expect(s.xp.total).toBe(80);
    expect(s.xp.level).toBe(2);
    expect(s.xp.intoLevel).toBe(30);
    expect(s.xp.nextLevelXp).toBe(150);
    expect(s.xp.pct).toBe(30);
    expect(s.xp.breakdown).toEqual({ exercises: 60, hintFreeBonus: 20, quizzes: 0, lessons: 0 });
  });
  it('is idempotent when re-passing the same exercise, and failed attempts give no XP', () => {
    const s = run([
      att('g1', '2026-06-10T01:00:00Z', { validated: false }),
      att('g1', '2026-06-10T02:00:00Z'),
      att('g1', '2026-06-10T03:00:00Z'),
      att('g1', '2026-06-10T04:00:00Z', { hints: 0 }),
    ]);
    expect(s.xp.total).toBe(20);
  });
  it('tracks JS and TS validations of the same exercise separately', () => {
    const s = run([att('g1', '2026-06-10T01:00:00Z'), att('g1', '2026-06-10T02:00:00Z', { language: 'ts' })]);
    expect(s.xp.total).toBe(40);
  });
  it('gives no points for views alone', () => {
    const s = run([viewed('l1', '2026-06-10T01:00:00Z'), viewed('l2', '2026-06-10T02:00:00Z')]);
    expect(s.xp.total).toBe(0);
    expect(s.streak.current).toBe(0);
    expect(s.stats.practiceDays).toBe(0);
  });
  it('scales quiz XP by score and only adds improvements on retake', () => {
    expect(run([quiz('q', 50, '2026-06-10T01:00:00Z')]).xp.total).toBe(10);
    const s2 = run([quiz('q', 50, '2026-06-10T01:00:00Z'), quiz('q', 100, '2026-06-10T02:00:00Z'), quiz('q', 20, '2026-06-10T03:00:00Z')]);
    expect(s2.xp.total).toBe(20);
    expect(s2.xp.breakdown.quizzes).toBe(20);
  });
  it('lesson complete is 15 once per lesson and language', () => {
    const s = run([done('l1', '2026-06-10T01:00:00Z'), done('l1', '2026-06-10T02:00:00Z'), done('l1', '2026-06-10T03:00:00Z', 'ts')]);
    expect(s.xp.total).toBe(30);
  });
  it('is independent of input order (replay sorts chronologically)', () => {
    const evs = [att('g1', '2026-06-10T01:00:00Z', { validated: false }), att('g1', '2026-06-10T02:00:00Z')];
    const a = run(evs);
    const b = run([...evs].reverse());
    expect(b.xp.total).toBe(a.xp.total);
    expect(b.stats.bounceBacks).toBe(1);
  });
});

describe('streaks', () => {
  it('counts consecutive local days; failed attempts and quizzes count', () => {
    const s = run([
      att('g1', '2026-06-08T10:00:00Z', { validated: false }),
      quiz('q', 60, '2026-06-09T10:00:00Z'),
      att('g1', '2026-06-10T09:00:00Z'),
    ]);
    expect(s.streak.current).toBe(3);
    expect(s.streak.longest).toBe(3);
    expect(s.streak.practicedToday).toBe(true);
    expect(s.streak.lastPracticeDay).toBe('2026-06-10');
  });
  it('keeps the streak alive until the end of today, with honest copy', () => {
    const s = run([att('g1', '2026-06-08T10:00:00Z'), att('g1', '2026-06-09T10:00:00Z')]);
    expect(s.streak.current).toBe(2);
    expect(s.streak.practicedToday).toBe(false);
    expect(s.streak.message).toBe('Practice today to keep your 2-day streak.');
  });
  it('allows no grace day: one missed day resets current but keeps longest', () => {
    const s = run([
      att('g1', '2026-06-05T10:00:00Z'),
      att('g1', '2026-06-06T10:00:00Z'),
      att('g1', '2026-06-07T10:00:00Z'),
      att('g1', '2026-06-09T00:30:00Z'),
    ]);
    // last practice was yesterday (06-09), so a fresh 1-day streak is alive; the old 3-day run is the longest
    expect(s.streak.current).toBe(1);
    expect(s.streak.longest).toBe(3);
    const gap = run([att('g1', '2026-06-05T10:00:00Z'), att('g1', '2026-06-06T10:00:00Z'), att('g1', '2026-06-07T10:00:00Z')]);
    expect(gap.streak.current).toBe(0);
    expect(gap.streak.longest).toBe(3);
    expect(gap.streak.message).toContain('longest is 3');
    const t = run([att('g1', '2026-06-07T10:00:00Z'), att('g1', '2026-06-09T10:00:00Z')]);
    expect(t.streak.current).toBe(1);
    expect(t.streak.longest).toBe(1);
  });
  it('uses local calendar days across midnight', () => {
    const evs = [att('g1', '2026-06-09T23:30:00Z'), att('g1', '2026-06-10T00:30:00Z')];
    expect(run(evs, { tzOffsetMinutes: 0 }).stats.practiceDays).toBe(2); // two UTC days
    expect(run(evs, { tzOffsetMinutes: 120 }).stats.practiceDays).toBe(1); // 01:30 and 02:30 on 06-10 in UTC+2
    expect(run(evs, { tzOffsetMinutes: -300 }).stats.practiceDays).toBe(1); // 18:30 and 19:30 on 06-09 in UTC-5
    expect(localDayIndex(Date.parse('2026-06-10T00:30:00Z'), -300)).toBe(localDayIndex(Date.parse('2026-06-09T12:00:00Z'), 0));
  });
  it('decides "today" by the learner timezone', () => {
    const evs = [att('g1', '2026-06-09T22:30:00Z')]; // 06-10 00:30 in UTC+2
    const base = { events: evs, mastery: [], lessons, exercises, achievements: [], now: new Date('2026-06-10T10:00:00Z') };
    expect(computeEngagement({ ...base, tzOffsetMinutes: 120 }).streak.practicedToday).toBe(true);
    const u = computeEngagement({ ...base, tzOffsetMinutes: 0 });
    expect(u.streak.practicedToday).toBe(false);
    expect(u.streak.current).toBe(1);
  });
  it('has a start message with no evidence', () => {
    expect(run([]).streak.message).toMatch(/first streak/);
  });
});

describe('achievements', () => {
  it('earnedAt is the event that first satisfied it, with progress for unearned ones', () => {
    const achievements = [def('v2', { type: 'validatedAttempts', min: 2 }), def('v3', { type: 'validatedAttempts', min: 3 })];
    const s = run([att('g1', '2026-06-08T10:00:00Z'), att('d1', '2026-06-09T10:00:00Z'), att('g1', '2026-06-10T10:00:00Z')], { achievements });
    expect(byId(s, 'v2')).toMatchObject({ earned: true, earnedAt: '2026-06-09T10:00:00Z', progress: { current: 2, target: 2 } });
    expect(byId(s, 'v3')).toMatchObject({ earned: false, earnedAt: null, progress: { current: 2, target: 3 } });
    expect(s.recentlyEarned.map((a) => a.id)).toEqual(['v2']);
  });
  it('replays out-of-order input chronologically', () => {
    const achievements = [def('v2', { type: 'validatedAttempts', min: 2 })];
    const evs = [att('d1', '2026-06-09T10:00:00Z'), att('g1', '2026-06-08T10:00:00Z')];
    expect(byId(run(evs, { achievements }), 'v2').earnedAt).toBe('2026-06-09T10:00:00Z');
  });
  it('bounce-back: failed then validated the same exercise', () => {
    const achievements = [def('bb', { type: 'bounceBacks', min: 1 })];
    const s = run([att('g1', '2026-06-10T01:00:00Z', { validated: false }), att('g1', '2026-06-10T02:00:00Z'), att('d1', '2026-06-10T03:00:00Z')], { achievements });
    expect(s.stats.bounceBacks).toBe(1);
    expect(byId(s, 'bb').earnedAt).toBe('2026-06-10T02:00:00Z');
    const t = run([att('d1', '2026-06-10T01:00:00Z'), att('d1', '2026-06-10T02:00:00Z', { validated: false })], { achievements });
    expect(t.stats.bounceBacks).toBe(0);
    expect(byId(t, 'bb').earned).toBe(false);
  });
  it('hint-free challenges need kind challenge and zero hints', () => {
    const achievements = [def('hf', { type: 'hintFreeChallenges', min: 1 })];
    expect(byId(run([att('c1', '2026-06-10T01:00:00Z', { hints: 1 }), att('g1', '2026-06-10T02:00:00Z')], { achievements }), 'hf').earned).toBe(false);
    expect(byId(run([att('c1', '2026-06-10T01:00:00Z')], { achievements }), 'hf').earned).toBe(true);
  });
  it('debug missions and mutants caught derive from validated exercises only', () => {
    const achievements = [def('dbg', { type: 'debugMissionsSolved', min: 1 }), def('mut', { type: 'mutantsCaught', min: 2 })];
    const s0 = run([att('d1', '2026-06-10T01:00:00Z', { validated: false }), att('c1', '2026-06-10T02:00:00Z', { validated: false, status: 'passed' })], { achievements });
    expect(byId(s0, 'dbg').earned).toBe(false);
    expect(s0.stats.mutantsCaught).toBe(0);
    const s1 = run([att('d1', '2026-06-10T01:00:00Z'), att('c1', '2026-06-10T02:00:00Z'), att('c1', '2026-06-10T03:00:00Z')], { achievements });
    expect(byId(s1, 'dbg').earned).toBe(true);
    expect(s1.stats.mutantsCaught).toBe(2);
    expect(byId(s1, 'mut').earnedAt).toBe('2026-06-10T02:00:00Z');
  });
  it('quiz criteria', () => {
    const achievements = [def('qp', { type: 'quizPerfect', min: 1 }), def('qc', { type: 'quizzesCompleted', min: 2 })];
    const s = run([quiz('a', 80, '2026-06-10T01:00:00Z'), quiz('a', 100, '2026-06-10T02:00:00Z'), quiz('b', 40, '2026-06-10T03:00:00Z')], { achievements });
    expect(byId(s, 'qp').earnedAt).toBe('2026-06-10T02:00:00Z');
    expect(byId(s, 'qc').earnedAt).toBe('2026-06-10T03:00:00Z');
  });
  it('streakDays is earned on the day the run is reached and stays earned after the streak ends', () => {
    const achievements = [def('s3', { type: 'streakDays', min: 3 })];
    const s = run([att('g1', '2026-06-01T10:00:00Z'), att('g1', '2026-06-02T10:00:00Z'), att('g1', '2026-06-03T10:00:00Z')], { achievements });
    expect(byId(s, 's3')).toMatchObject({ earned: true, earnedAt: '2026-06-03T10:00:00Z' });
    expect(s.streak.current).toBe(0);
    expect(s.streak.longest).toBe(3);
  });
  it('bothLanguages needs a validated exercise in js and in ts', () => {
    const achievements = [def('bl', { type: 'bothLanguages' })];
    const a = run([att('g1', '2026-06-10T01:00:00Z'), att('d1', '2026-06-10T02:00:00Z')], { achievements });
    expect(byId(a, 'bl')).toMatchObject({ earned: false, progress: { current: 1, target: 2 } });
    const b = run([att('g1', '2026-06-10T01:00:00Z'), att('d1', '2026-06-10T02:00:00Z', { language: 'ts' })], { achievements });
    expect(byId(b, 'bl').earnedAt).toBe('2026-06-10T02:00:00Z');
  });
  it('lessonsCompleted and stageComplete (never earned on an empty stage)', () => {
    const achievements = [def('lc', { type: 'lessonsCompleted', min: 2 }), def('st0', { type: 'stageComplete', stage: 0 }), def('st9', { type: 'stageComplete', stage: 9 })];
    const s = run([done('l1', '2026-06-10T01:00:00Z'), done('l2', '2026-06-10T02:00:00Z', 'ts')], { achievements });
    expect(byId(s, 'lc').earnedAt).toBe('2026-06-10T02:00:00Z');
    expect(byId(s, 'st0').earnedAt).toBe('2026-06-10T02:00:00Z');
    expect(byId(s, 'st9').earned).toBe(false);
    const p = run([done('l1', '2026-06-10T01:00:00Z')], { achievements });
    expect(byId(p, 'st0').progress).toEqual({ current: 1, target: 2 });
  });
  it('skillsAtState uses mastery and states at or above count', () => {
    const mastery: SkillStatus[] = [
      { skillId: 'a', language: 'js', state: 'competent', reason: '', lastPracticedAt: '2026-06-05T00:00:00Z', revisionFlag: false },
      { skillId: 'b', language: 'js', state: 'advanced', reason: '', lastPracticedAt: '2026-06-07T00:00:00Z', revisionFlag: false },
      { skillId: 'c', language: 'ts', state: 'learning', reason: '', lastPracticedAt: null, revisionFlag: false },
    ];
    const achievements = [def('k2', { type: 'skillsAtState', state: 'competent', count: 2 }), def('k3', { type: 'skillsAtState', state: 'competent', count: 3 })];
    const s = run([], { achievements, mastery });
    expect(byId(s, 'k2')).toMatchObject({ earned: true, earnedAt: '2026-06-07T00:00:00Z' });
    expect(byId(s, 'k3')).toMatchObject({ earned: false, progress: { current: 2, target: 3 } });
    expect(s.milestones.map((m) => m.label)).toEqual(['b (JavaScript) reached advanced', 'a (JavaScript) reached competent']);
  });
  it('hides title, description and progress of unearned hidden achievements until earned', () => {
    const achievements = [def('secret', { type: 'validatedAttempts', min: 2 }, true)];
    const locked = run([att('g1', '2026-06-10T01:00:00Z')], { achievements });
    expect(byId(locked, 'secret')).toMatchObject({ title: 'Hidden achievement', earned: false, progress: null, hidden: true });
    expect(locked.nextGoal).toBeNull();
    const open = run([att('g1', '2026-06-10T01:00:00Z'), att('d1', '2026-06-10T02:00:00Z')], { achievements });
    expect(byId(open, 'secret')).toMatchObject({ title: 'secret', earned: true });
  });
  it('nextGoal is the closest unearned achievement', () => {
    const achievements = [def('far', { type: 'validatedAttempts', min: 10 }), def('near', { type: 'lessonsCompleted', min: 2 })];
    const s = run([att('g1', '2026-06-10T01:00:00Z'), done('l1', '2026-06-10T02:00:00Z')], { achievements });
    expect(s.nextGoal).toMatchObject({ id: 'near', progress: { current: 1, target: 2 } });
  });
  it('never earns anything from an empty history', () => {
    const achievements = [def('v', { type: 'validatedAttempts', min: 1 }), def('s', { type: 'streakDays', min: 1 }), def('q', { type: 'quizzesCompleted', min: 1 })];
    const s = run([], { achievements });
    expect(s.achievements.every((a) => !a.earned)).toBe(true);
    expect(s.xp.total).toBe(0);
  });
});
