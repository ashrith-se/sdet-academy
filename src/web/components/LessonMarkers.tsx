import { createContext, useContext } from 'react';
import type { AttemptRecord, Language } from '../../shared/schemas.js';
import { exerciseProgress } from '../progress.js';
import { Badge } from './ui.js';
import { KIND_ICON, KIND_LABEL } from '../playful.js';

export interface MarkerExercise {
  id: string;
  title: string;
  kind: string;
}
export interface LessonMarkerContext {
  /** null while exercises are still loading */
  exercises: MarkerExercise[] | null;
  /** false when the lesson is not offered on the current language path */
  available: boolean;
  attempts: AttemptRecord[];
  language: Language;
  goTo: (exerciseId: string) => void;
}

const Ctx = createContext<LessonMarkerContext | null>(null);
export const LessonMarkersProvider = Ctx.Provider;

export function TryItCard({ exerciseId }: { exerciseId: string }) {
  const ctx = useContext(Ctx);
  if (!ctx) {
    return (
      <aside role="note" className="callout callout-mistake" aria-label="Exercise marker">
        <p><span className="callout-label">Exercise</span> The exercise "{exerciseId}" is only shown inside a lesson page.</p>
      </aside>
    );
  }
  if (!ctx.available) {
    return (
      <aside role="note" className="callout callout-interview" aria-label="Exercise not available on this path">
        <p><span className="callout-label">Try it</span> The exercise "{exerciseId}" is not available on the {ctx.language.toUpperCase()} path. Switch to the other language path (Dashboard, or the tabs on the lesson) to practise it.</p>
      </aside>
    );
  }
  if (ctx.exercises === null) return <p role="status" className="text-sm text-muted my-3">Loading exercise...</p>;
  const ex = ctx.exercises.find((e) => e.id === exerciseId);
  if (!ex) {
    return (
      <aside role="note" className="callout callout-mistake" aria-label="Missing exercise">
        <p><span className="callout-label">Missing exercise</span> The exercise "{exerciseId}" is not part of this lesson, so it cannot be opened here.</p>
      </aside>
    );
  }
  const status = exerciseProgress(ctx.attempts, ex.id, ctx.language);
  return (
    <section className="tryit" aria-label={`Try it: ${ex.title}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <Badge tone="info">{KIND_ICON[ex.kind as keyof typeof KIND_ICON] ?? ''} {KIND_LABEL[ex.kind as keyof typeof KIND_LABEL] ?? ex.kind}</Badge>
        <span className="font-semibold">{ex.title}</span>
        {status === 'validated' ? <Badge tone="good">validated</Badge> : status === 'attempted' ? <Badge tone="warn">attempted</Badge> : <Badge>not tried</Badge>}
        <button className="btn btn-primary ml-auto" onClick={() => ctx.goTo(ex.id)} aria-label={`Open exercise: ${ex.title}`}>
          {status === 'not-tried' ? 'Try it' : 'Open it'}
        </button>
      </div>
    </section>
  );
}
