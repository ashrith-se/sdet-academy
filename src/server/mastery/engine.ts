import type { ExerciseDef, LessonMeta, MasteryState, Skill, SkillLanguage, SkillStatus } from '../../shared/schemas.js';
import type { StoredEvent } from '../persistence/index.js';

export type MasteryConfig = {
  /** Quiz score (percent) needed, on top of 'advanced', for 'mastered'. */
  quizMasteryPct: number;
  /** lastPracticedAt older than this many days suggests revision (never lowers state). */
  staleDays: number;
  /** If true, 'advanced' also needs a validated challenge pass with zero hints. */
  advancedNeedsHintFreeChallenge: boolean;
};
export const MASTERY_CONFIG: MasteryConfig = {
  quizMasteryPct: 80,
  staleDays: 30,
  advancedNeedsHintFreeChallenge: true,
};

export type RevisionFlagInput = { skillId: string; language: SkillLanguage }[];

export type MasteryInput = {
  skills: Skill[];
  lessons: LessonMeta[];
  exercises: ExerciseDef[];
  events: StoredEvent[];
  revisionFlags: RevisionFlagInput;
  now: Date;
  /** Optional: skill ids whose interview score is weak. Only flags revision; it never changes a state or gives mastery. */
  interviewWeakSkills?: Set<string>;
};

const DAY = 86_400_000;

/** Pure: no I/O, no clock reads. Evidence is tracked per (skillId, language); js and ts never merge. */
export function computeMastery(input: MasteryInput, config: Partial<MasteryConfig> = {}): SkillStatus[] {
  const cfg = { ...MASTERY_CONFIG, ...config };
  const lessonSkills = new Map(input.lessons.map((l) => [l.id, l.skills]));
  const exercises = new Map(input.exercises.map((e) => [e.id, e]));
  const manual = new Set(input.revisionFlags.map((f) => `${f.skillId}|${f.language}`));

  return input.skills.map((skill): SkillStatus => {
    const lang = skill.language;
    // evidence matches this skill entry if languages are equal, or either side is 'shared'
    const langMatches = (l: SkillLanguage) => lang === 'shared' || l === 'shared' || l === lang;

    let viewed = false;
    let quizBest: number | null = null;
    let anyAttempt = false;
    let challengePass = false;
    let challengeHintFree = false;
    let debugPass = false;
    let attempts = 0;
    let validatedPasses = 0;
    let last: string | null = null;

    for (const ev of input.events) {
      if (ev.type === 'lesson-viewed' || ev.type === 'lesson-complete') {
        if (langMatches(ev.language) && lessonSkills.get(ev.lessonId)?.includes(skill.id)) viewed = true;
      } else if (ev.type === 'quiz') {
        if (ev.skills.includes(skill.id)) quizBest = Math.max(quizBest ?? 0, ev.scorePct);
      } else if (ev.type === 'attempt') {
        const a = ev.attempt;
        const ex = exercises.get(a.exerciseId);
        if (!ex || !ex.skills.includes(skill.id) || !langMatches(a.language)) continue;
        anyAttempt = true;
        attempts++;
        if (last === null || ev.at > last) last = ev.at;
        if (a.validated && a.status === 'passed') {
          validatedPasses++;
          if (ex.kind === 'challenge') {
            challengePass = true;
            if (a.hintsUsed === 0) challengeHintFree = true;
          } else if (ex.kind === 'debug') debugPass = true;
        }
      }
    }

    const advancedOk = challengePass && debugPass && (!cfg.advancedNeedsHintFreeChallenge || challengeHintFree);
    const quizOk = quizBest !== null && quizBest >= cfg.quizMasteryPct;
    let state: MasteryState;
    let reason: string;
    if (advancedOk && quizOk) {
      state = 'mastered';
      reason = `Validated challenge (no hints) and debug exercise passed, and quiz score ${quizBest}% >= ${cfg.quizMasteryPct}%.`;
    } else if (advancedOk) {
      state = 'advanced';
      reason =
        quizBest === null
          ? `Validated challenge (no hints) and debug exercise passed. Mastery needs a quiz score of ${cfg.quizMasteryPct}%+ (none taken).`
          : `Validated challenge (no hints) and debug exercise passed. Quiz best ${quizBest}% is below the ${cfg.quizMasteryPct}% needed for mastery.`;
    } else if (challengePass) {
      state = 'competent';
      reason = debugPass
        ? 'Independent challenge and debug passed and validated, but no hint-free validated challenge yet.'
        : 'Independent challenge exercise passed and validated. Advanced needs a validated debug exercise too.';
    } else if (anyAttempt) {
      state = 'practising';
      reason = 'Exercise attempted, but no independent challenge has passed validation yet.';
    } else if (viewed || quizBest !== null) {
      state = 'learning';
      reason =
        quizBest !== null && !viewed
          ? 'Quiz taken, but a quiz alone is not evidence of skill; try an exercise.'
          : 'Lesson viewed or completed; no exercise attempted yet.';
    } else {
      state = 'not-started';
      reason = 'No evidence yet.';
    }

    const manualFlag = manual.has(`${skill.id}|${lang}`);
    const interviewWeak = input.interviewWeakSkills?.has(skill.id) === true;
    const stale = state !== 'not-started' && last !== null && input.now.getTime() - Date.parse(last) > cfg.staleDays * DAY;
    if (stale) reason += ` Revision suggested: last practised more than ${cfg.staleDays} days ago.`;
    if (manualFlag) reason += ' Flagged for revision by you.';
    if (interviewWeak) reason += ' Revision suggested: your interview practice on this skill scored below 60%. Interview answers never change this state.';

    // What is still missing for the next state (plain words, no "objective competence" claim).
    const needs: string[] = [];
    if (state === 'not-started') needs.push('open a lesson for this skill');
    if (state === 'not-started' || state === 'learning') needs.push('run an exercise for this skill');
    if (!challengePass && state !== 'not-started') needs.push('pass a validated challenge exercise');
    if (challengePass && !debugPass) needs.push('pass a validated debug exercise');
    if (challengePass && cfg.advancedNeedsHintFreeChallenge && !challengeHintFree) needs.push('pass a challenge without hints');
    if (advancedOk && !quizOk) needs.push(`score ${cfg.quizMasteryPct}% or more on the quiz`);
    const next = state === 'mastered' ? 'Nothing more needed. Practise again from time to time to stay fresh.' : `To move up: ${needs.join(', then ')}.`;

    return {
      skillId: skill.id,
      language: lang,
      state,
      reason,
      lastPracticedAt: last,
      revisionFlag: manualFlag || stale || interviewWeak,
      stale,
      next,
      evidence: { viewed, quizBestPct: quizBest, attempts, validatedPasses, challengePassed: challengePass, challengeHintFree, debugPassed: debugPass },
    };
  });
}
