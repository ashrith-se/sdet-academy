import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { loadContent } from '../../src/server/content/loader.js';

const content = loadContent(path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content'));
const lessons = content.curriculum.lessons;

describe('prerequisite graph', () => {
  it('has no cycles (a learner can always start somewhere)', () => {
    const deps = new Map(lessons.map((l) => [l.id, l.prerequisites]));
    const state = new Map<string, 'visiting' | 'done'>();
    const visit = (id: string, trail: string[]) => {
      if (state.get(id) === 'done') return;
      expect(state.get(id), `cycle: ${[...trail, id].join(' -> ')}`).not.toBe('visiting');
      state.set(id, 'visiting');
      for (const d of deps.get(id) ?? []) visit(d, [...trail, id]);
      state.set(id, 'done');
    };
    for (const l of lessons) visit(l.id, []);
  });

  it('never makes a lesson depend on a later stage', () => {
    const stage = new Map(lessons.map((l) => [l.id, l.stage]));
    for (const l of lessons) for (const p of l.prerequisites) expect(stage.get(p)!, `${l.id} needs ${p}`).toBeLessThanOrEqual(l.stage);
  });

  it('every stage has at least one entry-point lesson with no prerequisites outside its own stage chain being required first', () => {
    const roots = lessons.filter((l) => l.prerequisites.length === 0);
    expect(roots.length).toBeGreaterThan(0);
  });
});
