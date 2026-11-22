import { z } from 'zod';
import { MasteryState } from './schemas.js';

/* Engagement types. Everything here is derived from stored evidence (attempts, quizzes, lesson completions);
   nothing is ever invented or stored separately. */

export const AchievementTier = z.enum(['bronze', 'silver', 'gold', 'platinum']);
export type AchievementTier = z.infer<typeof AchievementTier>;

const n = z.number().int().min(1);

/** Closed set of criteria types. Each one is computed from real evidence by src/server/engagement/engine.ts. */
export const AchievementCriteria = z.discriminatedUnion('type', [
  /** distinct (exercise, language) pairs that reached `validated` */
  z.object({ type: z.literal('validatedAttempts'), min: n }),
  /** distinct challenge exercises validated with zero hints */
  z.object({ type: z.literal('hintFreeChallenges'), min: n }),
  /** distinct debug exercises validated */
  z.object({ type: z.literal('debugMissionsSolved'), min: n }),
  /** exercises that failed (unvalidated) at least once and were then validated */
  z.object({ type: z.literal('bounceBacks'), min: n }),
  /** distinct quizzes finished with 100% */
  z.object({ type: z.literal('quizPerfect'), min: n }),
  /** distinct quizzes finished (all questions answered) */
  z.object({ type: z.literal('quizzesCompleted'), min: n }),
  /** distinct lessons marked complete */
  z.object({ type: z.literal('lessonsCompleted'), min: n }),
  /** skills (per language) at this mastery state or higher */
  z.object({ type: z.literal('skillsAtState'), state: MasteryState, count: n }),
  /** longest run of consecutive local days with real practice */
  z.object({ type: z.literal('streakDays'), min: n }),
  /** validated an exercise in JavaScript AND in TypeScript */
  z.object({ type: z.literal('bothLanguages') }),
  /** every lesson of the stage is complete */
  z.object({ type: z.literal('stageComplete'), stage: z.number().int().min(0).max(23) }),
  /** planted bugs (mutants) caught by validated exercises */
  z.object({ type: z.literal('mutantsCaught'), min: n }),
]);
export type AchievementCriteria = z.infer<typeof AchievementCriteria>;

export const AchievementDef = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1), // how it is earned, in plain words
  tier: AchievementTier,
  hidden: z.boolean().optional(), // surprise: title/description/progress withheld until earned
  criteria: AchievementCriteria,
});
export type AchievementDef = z.infer<typeof AchievementDef>;

export const AchievementFile = z.object({
  version: z.number().int(),
  achievements: z.array(AchievementDef),
});
export type AchievementFile = z.infer<typeof AchievementFile>;

export const AchievementStatus = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  tier: AchievementTier,
  hidden: z.boolean(),
  earned: z.boolean(),
  earnedAt: z.string().nullable(),
  progress: z.object({ current: z.number(), target: z.number() }).nullable(), // null for unearned hidden ones
});
export type AchievementStatus = z.infer<typeof AchievementStatus>;

export const EngagementSummary = z.object({
  xp: z.object({
    total: z.number(),
    level: z.number(),
    levelTitle: z.string(),
    levelStartXp: z.number(),
    nextLevelXp: z.number(),
    intoLevel: z.number(),
    pct: z.number(), // 0-100 progress to next level
    breakdown: z.object({ exercises: z.number(), hintFreeBonus: z.number(), quizzes: z.number(), lessons: z.number() }),
  }),
  streak: z.object({
    current: z.number(),
    longest: z.number(),
    practicedToday: z.boolean(),
    lastPracticeDay: z.string().nullable(), // local calendar day, YYYY-MM-DD
    message: z.string(),
  }),
  achievements: z.array(AchievementStatus),
  recentlyEarned: z.array(AchievementStatus),
  milestones: z.array(
    z.object({ skillId: z.string(), language: z.string(), state: MasteryState, label: z.string(), at: z.string().nullable() }),
  ),
  nextGoal: z.object({ id: z.string(), title: z.string(), description: z.string(), progress: z.object({ current: z.number(), target: z.number() }) }).nullable(),
  stats: z.object({
    validatedExercises: z.number(),
    hintFreeChallenges: z.number(),
    debugMissionsSolved: z.number(),
    bounceBacks: z.number(),
    mutantsCaught: z.number(),
    quizzesCompleted: z.number(),
    quizPerfect: z.number(),
    lessonsCompleted: z.number(),
    practiceDays: z.number(),
  }),
});
export type EngagementSummary = z.infer<typeof EngagementSummary>;
