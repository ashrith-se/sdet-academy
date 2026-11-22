import type { ExerciseDef, LessonMeta, MasteryState, Skill, SkillStatus } from '../../shared/schemas.js';
import type { AchievementCriteria, AchievementDef, AchievementStatus, EngagementSummary } from '../../shared/engagement.js';
import type { StoredEvent } from '../persistence/index.js';

/**
 * Engagement engine. Pure: no I/O and no clock reads (`now` is a parameter).
 *
 * Everything is derived by replaying stored evidence in chronological order. Nothing is stored separately, so XP,
 * streaks and achievements can never drift from the real evidence, and XP never decreases (every rule only adds).
 *
 * XP FORMULAS (documented, deliberately modest):
 *  - first validated run of an exercise, per (exercise, language): guided 10, debug 20, challenge 30
 *    (re-passing the same exercise again earns nothing; unknown exercise ids count as guided)
 *  - hint-free bonus +10, only on that first validated run, only when hintsUsed === 0
 *  - quiz: round(20 * scorePct / 100) per quiz, tracking the best score: a retake only adds the improvement
 *  - lesson complete: 15 once per (lesson, language)
 *  - failed attempts, lesson views and quiz questions answered without finishing earn 0 XP
 *
 * LEVELS: xpForLevel(L) = 25 * L * (L - 1)  (L2 at 50 XP, L3 at 150, L4 at 300, L5 at 500, ...).
 *
 * STREAK: consecutive LOCAL calendar days (tzOffsetMinutes = minutes EAST of UTC, e.g. 120 for UTC+2) that contain
 * at least one attempt (failed ones count: trying is practice) or one finished quiz. No grace days.
 */
export const XP_RULES = {
  exercise: { guided: 10, debug: 20, challenge: 30 },
  hintFreeBonus: 10,
  quizMax: 20,
  lessonComplete: 15,
} as const;

export const xpForLevel = (level: number) => 25 * level * (level - 1);
export function levelForXp(xp: number): number {
  let l = Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * xp) / 25)) / 2));
  while (xpForLevel(l + 1) <= xp) l++;
  while (l > 1 && xpForLevel(l) > xp) l--;
  return l;
}
const LEVEL_TITLES = ['Newcomer', 'Explorer', 'Tinkerer', 'Debugger', 'Test Writer', 'Automator', 'Bug Hunter', 'Quality Engineer', 'Test Architect', 'SDET'];
export const levelTitle = (level: number) => LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1] ?? 'SDET';

const STATE_ORDER: MasteryState[] = ['not-started', 'learning', 'practising', 'competent', 'advanced', 'mastered'];
const rank = (s: MasteryState) => STATE_ORDER.indexOf(s);
const MS_DAY = 86_400_000;

export type EngagementInput = {
  events: StoredEvent[];
  mastery: SkillStatus[];
  lessons: LessonMeta[];
  exercises: ExerciseDef[];
  achievements: AchievementDef[];
  now: Date;
  tzOffsetMinutes: number;
  /** optional: used only to show friendly skill names in milestones */
  skills?: Skill[];
};

export function localDayIndex(ms: number, tzOffsetMinutes: number): number {
  return Math.floor((ms + tzOffsetMinutes * 60_000) / MS_DAY);
}
export const dayString = (idx: number) => new Date(idx * MS_DAY).toISOString().slice(0, 10);

type Counters = {
  validated: Set<string>; // ex|lang
  hintFree: Set<string>; // challenge ex|lang validated with 0 hints
  debug: Set<string>;
  failedFirst: Set<string>; // ex|lang with an unvalidated attempt and no validation yet
  bounced: Set<string>;
  langs: Set<string>; // js/ts with at least one validated exercise
  mutants: number;
  quizBest: Map<string, number>;
  completed: Set<string>; // lesson ids (any language)
  completedPairs: Set<string>; // lesson|lang
  days: Set<number>;
  run: number;
  longest: number;
  lastDay: number | null;
};

const fresh = (): Counters => ({
  validated: new Set(), hintFree: new Set(), debug: new Set(), failedFirst: new Set(), bounced: new Set(), langs: new Set(),
  mutants: 0, quizBest: new Map(), completed: new Set(), completedPairs: new Set(), days: new Set(), run: 0, longest: 0, lastDay: null,
});

function byTime(a: StoredEvent, b: StoredEvent): number {
  const d = Date.parse(a.at) - Date.parse(b.at);
  if (d !== 0 && !Number.isNaN(d)) return d;
  return (a.id ?? 0) - (b.id ?? 0);
}

type Metric = { current: number; target: number };

function metric(c: AchievementCriteria, k: Counters, lessons: LessonMeta[], mastery: SkillStatus[]): Metric {
  switch (c.type) {
    case 'validatedAttempts':
      return { current: k.validated.size, target: c.min };
    case 'hintFreeChallenges':
      return { current: k.hintFree.size, target: c.min };
    case 'debugMissionsSolved':
      return { current: k.debug.size, target: c.min };
    case 'bounceBacks':
      return { current: k.bounced.size, target: c.min };
    case 'quizPerfect':
      return { current: [...k.quizBest.values()].filter((s) => s >= 100).length, target: c.min };
    case 'quizzesCompleted':
      return { current: k.quizBest.size, target: c.min };
    case 'lessonsCompleted':
      return { current: k.completed.size, target: c.min };
    case 'streakDays':
      return { current: k.longest, target: c.min };
    case 'bothLanguages':
      return { current: k.langs.size, target: 2 };
    case 'mutantsCaught':
      return { current: k.mutants, target: c.min };
    case 'stageComplete': {
      const inStage = lessons.filter((l) => l.stage === c.stage);
      // A stage with no lessons yet cannot be completed (never earn on an empty set).
      return { current: inStage.filter((l) => k.completed.has(l.id)).length, target: inStage.length || 1 };
    }
    case 'skillsAtState':
      return { current: mastery.filter((m) => rank(m.state) >= rank(c.state)).length, target: c.count };
  }
}

export function computeEngagement(input: EngagementInput): EngagementSummary {
  const { lessons, achievements, mastery, now, tzOffsetMinutes } = input;
  const exById = new Map(input.exercises.map((e) => [e.id, e]));
  const events = [...input.events].sort(byTime);
  const k = fresh();
  const earnedAt = new Map<string, string>();
  const bd = { exercises: 0, hintFreeBonus: 0, quizzes: 0, lessons: 0 };
  const replayDefs = achievements.filter((a) => a.criteria.type !== 'skillsAtState');

  const evaluate = (at: string) => {
    for (const def of replayDefs) {
      if (earnedAt.has(def.id)) continue;
      const m = metric(def.criteria, k, lessons, mastery);
      const empty = def.criteria.type === 'stageComplete' && !lessons.some((l) => l.stage === (def.criteria as { stage: number }).stage);
      if (!empty && m.current >= m.target) earnedAt.set(def.id, at);
    }
  };

  for (const ev of events) {
    const t = Date.parse(ev.at);
    if (Number.isNaN(t)) continue; // unusable timestamp: cannot be placed on a calendar day
    let practice = false;
    if (ev.type === 'attempt') {
      practice = true;
      const a = ev.attempt;
      const key = `${a.exerciseId}|${a.language}`;
      const ex = exById.get(a.exerciseId);
      if (a.validated && a.status === 'passed') {
        if (!k.validated.has(key)) {
          k.validated.add(key);
          bd.exercises += XP_RULES.exercise[ex?.kind ?? 'guided'];
          if (a.hintsUsed === 0) bd.hintFreeBonus += XP_RULES.hintFreeBonus;
          if (k.failedFirst.has(key)) k.bounced.add(key);
          k.mutants += ex?.mutants.length ?? 0; // validated means every planted bug was caught
          k.langs.add(a.language);
        }
        if (ex?.kind === 'debug') k.debug.add(key);
        if (ex?.kind === 'challenge' && a.hintsUsed === 0) k.hintFree.add(key);
      } else if (!k.validated.has(key)) {
        k.failedFirst.add(key);
      }
    } else if (ev.type === 'quiz') {
      practice = true;
      const prev = k.quizBest.get(ev.quizId) ?? -1;
      if (ev.scorePct > prev) {
        const was = prev < 0 ? 0 : Math.round((XP_RULES.quizMax * prev) / 100);
        bd.quizzes += Math.round((XP_RULES.quizMax * ev.scorePct) / 100) - was;
        k.quizBest.set(ev.quizId, ev.scorePct);
      }
    } else if (ev.type === 'lesson-complete') {
      k.completed.add(ev.lessonId);
      const pk = `${ev.lessonId}|${ev.language}`;
      if (!k.completedPairs.has(pk)) {
        k.completedPairs.add(pk);
        bd.lessons += XP_RULES.lessonComplete;
      }
    }
    // lesson-viewed: deliberately nothing. Opening a lesson is not evidence.

    if (practice) {
      const d = localDayIndex(t, tzOffsetMinutes);
      if (k.lastDay === null || d > k.lastDay) {
        k.run = k.lastDay !== null && d === k.lastDay + 1 ? k.run + 1 : 1;
        k.lastDay = d;
        k.days.add(d);
        k.longest = Math.max(k.longest, k.run);
      }
    }
    evaluate(ev.at);
  }

  // Mastery-based achievements: mastery is a current snapshot (not an event stream), so the timestamp is the latest
  // lastPracticedAt among the qualifying skills (an upper bound for when the threshold was met).
  for (const def of achievements) {
    if (def.criteria.type !== 'skillsAtState' || earnedAt.has(def.id)) continue;
    const c = def.criteria;
    const qual = mastery.filter((m) => rank(m.state) >= rank(c.state));
    if (qual.length >= c.count) {
      const times = qual.map((m) => m.lastPracticedAt).filter((x): x is string => !!x).sort();
      earnedAt.set(def.id, times[times.length - 1] ?? events[events.length - 1]?.at ?? now.toISOString());
    }
  }

  const statuses: AchievementStatus[] = achievements.map((def) => {
    const at = earnedAt.get(def.id) ?? null;
    const m = metric(def.criteria, k, lessons, mastery);
    const hiddenLocked = !!def.hidden && at === null;
    return {
      id: def.id,
      title: hiddenLocked ? 'Hidden achievement' : def.title,
      description: hiddenLocked ? 'A surprise. Keep practising and it will reveal itself.' : def.description,
      tier: def.tier,
      hidden: !!def.hidden,
      earned: at !== null,
      earnedAt: at,
      progress: hiddenLocked ? null : { current: at !== null ? Math.max(m.current, m.target) : Math.min(m.current, m.target), target: m.target },
    };
  });

  // XP and level
  const total = bd.exercises + bd.hintFreeBonus + bd.quizzes + bd.lessons;
  const level = levelForXp(total);
  const start = xpForLevel(level);
  const next = xpForLevel(level + 1);

  // Streak
  const today = localDayIndex(now.getTime(), tzOffsetMinutes);
  const active = k.lastDay !== null && k.lastDay >= today - 1;
  const current = active ? k.run : 0;
  const practicedToday = k.lastDay !== null && k.lastDay === today;
  let message: string;
  if (current > 0 && practicedToday) {
    message = current === 1 ? 'Streak started: 1 day. Come back tomorrow to make it 2.' : `${current}-day streak, and today is already done.`;
  } else if (current > 0) {
    message = `Practice today to keep your ${current}-day streak.`;
  } else if (k.longest > 0) {
    message = `No active streak. Any exercise attempt or finished quiz today starts a new one (your longest is ${k.longest}).`;
  } else {
    message = 'Run an exercise or finish a quiz to start your first streak.';
  }

  const nameOf = new Map((input.skills ?? []).map((s) => [`${s.id}|${s.language}`, s.name]));
  const milestones = mastery
    .filter((m) => rank(m.state) >= rank('practising'))
    .map((m) => {
      const name = nameOf.get(`${m.skillId}|${m.language}`) ?? m.skillId;
      const lang = m.language === 'js' ? 'JavaScript' : m.language === 'ts' ? 'TypeScript' : null;
      return { skillId: m.skillId, language: m.language as string, state: m.state, label: `${name}${lang ? ` (${lang})` : ''} reached ${m.state}`, at: m.lastPracticedAt };
    })
    .sort((a, b) => rank(b.state) - rank(a.state) || (b.at ?? '').localeCompare(a.at ?? ''));

  const unearned = statuses.filter((s) => !s.earned && !s.hidden && s.progress && s.progress.target > 0);
  unearned.sort((a, b) => {
    const ra = a.progress!.current / a.progress!.target;
    const rb = b.progress!.current / b.progress!.target;
    return rb - ra || a.progress!.target - a.progress!.current - (b.progress!.target - b.progress!.current);
  });
  const ng = unearned[0];

  return {
    xp: {
      total, level, levelTitle: levelTitle(level), levelStartXp: start, nextLevelXp: next, intoLevel: total - start,
      pct: Math.min(100, Math.floor(((total - start) / (next - start)) * 100)), breakdown: bd,
    },
    streak: { current, longest: k.longest, practicedToday, lastPracticeDay: k.lastDay === null ? null : dayString(k.lastDay), message },
    achievements: statuses,
    recentlyEarned: statuses.filter((s) => s.earned).sort((a, b) => (b.earnedAt ?? '').localeCompare(a.earnedAt ?? '')).slice(0, 3),
    milestones,
    nextGoal: ng ? { id: ng.id, title: ng.title, description: ng.description, progress: ng.progress! } : null,
    stats: {
      validatedExercises: k.validated.size, hintFreeChallenges: k.hintFree.size, debugMissionsSolved: k.debug.size,
      bounceBacks: k.bounced.size, mutantsCaught: k.mutants, quizzesCompleted: k.quizBest.size,
      quizPerfect: [...k.quizBest.values()].filter((s) => s >= 100).length, lessonsCompleted: k.completed.size, practiceDays: k.days.size,
    },
  };
}
