import type { AttemptRecord, ExerciseDef, Language, LessonMeta } from '../shared/schemas.js';
import { exerciseXp, lessonXpAvailable } from '../shared/xp.js';

type Kind = ExerciseDef['kind'];

/** Friendly names for the three exercise types (the data model keeps guided / debug / challenge). */
export const KIND_LABEL: Record<Kind, string> = { guided: 'Quick win', debug: 'Debug mission', challenge: 'Boss challenge' };
export const KIND_ICON: Record<Kind, string> = { guided: '⚡', debug: '🐞', challenge: '👑' };
export const KIND_BLURB: Record<Kind, string> = {
  guided: 'A small guided task. Quick, and it builds confidence.',
  debug: 'Something is broken. Find out why and fix it.',
  challenge: 'Your turn to solve it with less help.',
};

/** Tab / card text: "<icon> <kind>: <title>", without repeating the kind when the title already starts with it. */
export function exerciseTabLabel(kind: Kind, title: string): string {
  const already = /^(quick win|debug mission|boss challenge|mini boss)\b/i.test(title.trim());
  return already ? `${KIND_ICON[kind]} ${title}` : `${KIND_ICON[kind]} ${KIND_LABEL[kind]}: ${title}`;
}

export interface QuestStep {
  key: string;
  label: string;
  icon: string;
  done: boolean;
  kind?: Kind;
}

/** Steps of a lesson "quest": every exercise, the quiz, then completion. Done-state comes only from stored evidence. */
export function questSteps(
  lesson: Pick<LessonMeta, 'id' | 'quizId' | 'exerciseIds'>,
  exercises: { id: string; kind: Kind }[],
  attempts: AttemptRecord[],
  lang: Language,
  lessonComplete: boolean,
): QuestStep[] {
  const steps: QuestStep[] = exercises.map((e) => ({
    key: e.id,
    label: KIND_LABEL[e.kind],
    icon: KIND_ICON[e.kind],
    kind: e.kind,
    done: attempts.some((a) => a.exerciseId === e.id && a.language === lang && a.validated),
  }));
  if (lesson.quizId) steps.push({ key: 'quiz', label: 'Quiz', icon: '🧠', done: false });
  steps.push({ key: 'complete', label: 'Lesson complete', icon: '🏁', done: lessonComplete });
  return steps;
}

export function questXp(exercises: { kind: Kind }[], hasQuiz: boolean): number {
  return lessonXpAvailable(exercises.map((e) => e.kind), hasQuiz);
}

/** XP shown in the celebration after a run: only the first validated run of an exercise earns XP (matches the engine). */
export function celebrationXp(kind: Kind, hintsUsed: number, alreadyValidatedBefore: boolean): number {
  return alreadyValidatedBefore ? 0 : exerciseXp(kind, hintsUsed === 0);
}

/** The next lesson to do in a list: first not-complete lesson whose prerequisites are all complete, else the first not-complete one. */
export function nextMission(lessons: LessonMeta[], completed: Set<string>): LessonMeta | null {
  const open = lessons.filter((l) => !completed.has(l.id) && l.depth !== 'outline');
  return open.find((l) => l.prerequisites.every((p) => completed.has(p))) ?? open[0] ?? null;
}
