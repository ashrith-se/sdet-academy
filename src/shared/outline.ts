/** Course outline: stage (a course) -> chapters (inventory topics) -> lessons. Served by GET /api/outline. */
export type OutlineChapter = {
  id: string; // inventory topic id
  title: string;
  number: number; // 1-based position within the stage
  phase: number; // build phase that delivers it
  tracks: 'shared' | 'js' | 'ts' | 'both';
  lessonIds: string[]; // built lessons, in teaching order; empty = planned, not built yet
};
export type OutlineStage = {
  stage: number;
  title: string;
  section: string;
  phase: number;
  tracks: 'shared' | 'js' | 'ts' | 'both'; // which language track(s) this course serves
  chapters: OutlineChapter[];
};
export type Outline = { stages: OutlineStage[] };
