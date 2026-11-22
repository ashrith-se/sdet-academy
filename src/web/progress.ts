import type { AttemptRecord, Language, LessonMeta, MasteryState, SkillStatus } from '../shared/schemas.js';

export interface ProgressData {
  attempts: AttemptRecord[];
  completedLessons: { lessonId: string; language: 'shared' | Language }[];
  viewedLessons: string[];
}

export type LessonStatus = 'complete' | 'in-progress' | 'not-started';

/** The language a lesson runs in on the learner's path, or null if it is not offered there. Shared (language-neutral) lessons are offered on both paths and use the language of their exercises. */
export function lessonLanguage(l: LessonMeta, path: Language): Language | null {
  if (l.languages.includes(path)) return path;
  return l.shared ? (l.languages[0] ?? null) : null;
}

export function lessonsForLanguage(lessons: LessonMeta[], lang: Language): LessonMeta[] {
  return lessons.filter((l) => lessonLanguage(l, lang) !== null);
}

export function completedSet(p: ProgressData, lang: Language): Set<string> {
  return new Set(p.completedLessons.filter((c) => c.language === lang || c.language === 'shared').map((c) => c.lessonId));
}

export function lessonStatus(lesson: LessonMeta, p: ProgressData, lang: Language): LessonStatus {
  if (completedSet(p, lang).has(lesson.id)) return 'complete';
  const attempted = p.attempts.some((a) => lesson.exerciseIds.includes(a.exerciseId));
  return attempted || p.viewedLessons.includes(lesson.id) ? 'in-progress' : 'not-started';
}

/** Outline lessons have no teachable content yet, so they are never suggested. */
export function suggestNext(lessons: LessonMeta[], p: ProgressData, lang: Language): LessonMeta | null {
  const done = completedSet(p, lang);
  const known = new Set(lessons.map((l) => l.id));
  for (const l of lessonsForLanguage(lessons, lang)) {
    if (done.has(l.id) || l.depth === 'outline') continue;
    // unknown prerequisite ids cannot be satisfied; treat them as blocking
    if (l.prerequisites.every((id) => known.has(id) && done.has(id))) return l;
  }
  return null;
}

/** Most recently touched incomplete lesson (by attempts first, then last viewed). */
export function continueLearning(lessons: LessonMeta[], p: ProgressData, lang: Language): LessonMeta | null {
  const done = completedSet(p, lang);
  const candidates = lessonsForLanguage(lessons, lang).filter((l) => !done.has(l.id));
  const byTime = [...p.attempts].sort((a, b) => b.at.localeCompare(a.at));
  for (const a of byTime) {
    const l = candidates.find((c) => c.exerciseIds.includes(a.exerciseId));
    if (l) return l;
  }
  for (let i = p.viewedLessons.length - 1; i >= 0; i--) {
    const l = candidates.find((c) => c.id === p.viewedLessons[i]);
    if (l) return l;
  }
  return null;
}

export interface SectionProgress {
  section: string;
  total: number;
  done: number;
  pct: number;
}

export function sectionProgress(lessons: LessonMeta[], p: ProgressData, lang: Language): SectionProgress[] {
  const done = completedSet(p, lang);
  const map = new Map<string, SectionProgress>();
  for (const l of lessonsForLanguage(lessons, lang)) {
    const s = map.get(l.section) ?? { section: l.section, total: 0, done: 0, pct: 0 };
    s.total++;
    if (done.has(l.id)) s.done++;
    map.set(l.section, s);
  }
  for (const s of map.values()) s.pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
  return [...map.values()];
}

export function isExerciseValidated(attempts: AttemptRecord[], exerciseId: string, lang: Language): boolean {
  return attempts.some((a) => a.exerciseId === exerciseId && a.language === lang && a.validated);
}

export function failedAttempts(attempts: AttemptRecord[], exerciseId: string, lang: Language): number {
  return attempts.filter((a) => a.exerciseId === exerciseId && a.language === lang && !a.validated).length;
}

/** Lesson-complete is only offered when every exercise is validated (and there is at least one). */
export function canCompleteLesson(lesson: LessonMeta, attempts: AttemptRecord[], lang: Language): boolean {
  return lesson.exerciseIds.length > 0 && lesson.exerciseIds.every((id) => isExerciseValidated(attempts, id, lang));
}

/** Solution is offered after >= 2 failed attempts; otherwise only with explicit confirmation. */
export function solutionUnlocked(failed: number): boolean {
  return failed >= 2;
}

const STATE_ORDER: MasteryState[] = ['not-started', 'learning', 'practising', 'competent', 'advanced', 'mastered'];
export const stateRank = (s: MasteryState) => STATE_ORDER.indexOf(s);

export function skillsNeedingPractice(mastery: SkillStatus[], lang: Language, limit = 6): SkillStatus[] {
  return mastery
    .filter((m) => m.language === 'shared' || m.language === lang)
    .filter((m) => m.revisionFlag || m.state === 'learning' || m.state === 'practising')
    .sort((a, b) => Number(b.revisionFlag) - Number(a.revisionFlag) || stateRank(a.state) - stateRank(b.state))
    .slice(0, limit);
}

export function recentAttempts(p: ProgressData, limit = 8): AttemptRecord[] {
  return [...p.attempts].sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export type Outcome = 'validated' | 'passed' | 'failed' | 'error' | 'timeout';
/** "validated" is stronger than a merely passing run. */
export function outcomeOf(r: { status: AttemptRecord['status']; validated: boolean }): Outcome {
  if (r.validated) return 'validated';
  return r.status;
}

export type ExerciseProgress = 'not-tried' | 'attempted' | 'validated';
/** Status of one exercise on the given language path, from real attempts only. */
export function exerciseProgress(attempts: AttemptRecord[], exerciseId: string, lang: Language): ExerciseProgress {
  const mine = attempts.filter((a) => a.exerciseId === exerciseId && a.language === lang);
  if (mine.some((a) => a.validated)) return 'validated';
  return mine.length > 0 ? 'attempted' : 'not-tried';
}
