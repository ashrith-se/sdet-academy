/** XP rules shared by the engagement engine (server) and the lesson screens (web) so the numbers can never drift apart. */
export const XP_RULES = {
  exercise: { guided: 10, debug: 20, challenge: 30 },
  hintFreeBonus: 10,
  quizMax: 20,
  lessonComplete: 15,
} as const;

export type ExerciseKind = keyof typeof XP_RULES.exercise;

/** XP for the FIRST validated run of an exercise (re-passing earns nothing). */
export function exerciseXp(kind: ExerciseKind, hintFree: boolean): number {
  return XP_RULES.exercise[kind] + (hintFree ? XP_RULES.hintFreeBonus : 0);
}

/** The most XP a lesson can give: every exercise validated hint-free, a perfect quiz (if any), and completing the lesson. */
export function lessonXpAvailable(kinds: ExerciseKind[], hasQuiz: boolean): number {
  return kinds.reduce((n, k) => n + exerciseXp(k, true), 0) + (hasQuiz ? XP_RULES.quizMax : 0) + XP_RULES.lessonComplete;
}
