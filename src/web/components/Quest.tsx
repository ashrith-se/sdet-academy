import type { AttemptRecord, ExerciseDef, Language, LessonMeta } from '../../shared/schemas.js';
import { questSteps, questXp } from '../playful.js';

/** The lesson "quest": time, XP on offer, and a step trail whose ticks come only from validated evidence. */
export function QuestStrip({
  lesson,
  exercises,
  attempts,
  lang,
  complete,
}: {
  lesson: LessonMeta;
  exercises: { id: string; kind: ExerciseDef['kind'] }[];
  attempts: AttemptRecord[];
  lang: Language;
  complete: boolean;
}) {
  const steps = questSteps(lesson, exercises, attempts, lang, complete);
  const xp = questXp(exercises, !!lesson.quizId);
  const done = steps.filter((s) => s.done).length;
  return (
    <section className="quest card mb-4" aria-label="Lesson quest">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span><span aria-hidden="true">⏱</span> About {lesson.minutes} min</span>
        <span><span aria-hidden="true">⚡</span> {exercises.length} hands-on task{exercises.length === 1 ? '' : 's'}</span>
        <span><span aria-hidden="true">⭐</span> Up to {xp} XP on offer</span>
        <span className="ml-auto text-muted">{done} of {steps.length} steps done</span>
      </div>
      <ol className="quest-trail" aria-label="Quest steps">
        {steps.map((s, i) => (
          <li key={s.key} className={`quest-step ${s.done ? 'quest-done' : ''}`}>
            <span className="quest-dot" aria-hidden="true">{s.done ? '✓' : i + 1}</span>
            <span className="quest-label">
              <span aria-hidden="true">{s.icon}</span> {s.label}
              <span className="sr-only">{s.done ? ' (done)' : ' (to do)'}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
