import type { Outline, OutlineStage } from '../../shared/outline.js';
import type { LessonMeta } from '../../shared/schemas.js';
import type { Inventory } from './inventory.js';

type Tracks = OutlineStage['tracks'];

/** Chapters are inventory topics in baseline order; lessons attach through `lesson.topic`, keeping curriculum order. */
export function buildOutline(inv: Inventory, lessons: LessonMeta[]): Outline {
  const stages: OutlineStage[] = inv.stages.map((st) => {
    const topics = inv.topics.filter((t) => t.stage === st.stage);
    const chapters = topics.map((t, i) => ({
      id: t.id,
      title: t.title,
      number: i + 1,
      phase: t.phase,
      tracks: t.tracks,
      lessonIds: lessons.filter((l) => l.topic === t.id).map((l) => l.id),
    }));
    const kinds = new Set(topics.map((t) => t.tracks));
    const tracks: Tracks = kinds.size === 1 ? [...kinds][0]! : 'both';
    return { stage: st.stage, title: st.title, section: st.section, phase: st.phase, tracks, chapters };
  });
  return { stages };
}
