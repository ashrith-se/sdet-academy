import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { loadContent } from '../../src/server/content/loader.js';
import { loadInventory } from '../../src/server/content/inventory.js';
import { buildOutline } from '../../src/server/content/outline.js';

const contentDir = path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content');
const content = loadContent(contentDir);
const outline = buildOutline(loadInventory(contentDir), content.curriculum.lessons);

describe('course outline (chapters)', () => {
  it('covers all 24 stages and numbers chapters from 1 within each stage', () => {
    expect(outline.stages).toHaveLength(24);
    for (const st of outline.stages) st.chapters.forEach((c, i) => expect(c.number).toBe(i + 1));
  });

  it('places every built lesson in exactly one chapter, none lost, none duplicated', () => {
    const placed = outline.stages.flatMap((s) => s.chapters.flatMap((c) => c.lessonIds));
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(content.curriculum.lessons.map((l) => l.id).sort());
  });

  it('JavaScript and TypeScript are separate courses (Stage 2 is JS only, Stage 3 is TS only)', () => {
    expect(outline.stages.find((s) => s.stage === 2)!.tracks).toBe('js');
    expect(outline.stages.find((s) => s.stage === 3)!.tracks).toBe('ts');
    const jsLessons = outline.stages.find((s) => s.stage === 2)!.chapters.flatMap((c) => c.lessonIds);
    for (const id of jsLessons) expect(content.curriculum.lessons.find((l) => l.id === id)!.languages).toEqual(['js']);
  });

  it('unbuilt chapters are explicit (planned), not hidden and not faked', () => {
    const planned = outline.stages.flatMap((s) => s.chapters).filter((c) => c.lessonIds.length === 0);
    // Phase 8: every inventory topic now has a lesson, so no chapter may be left unbuilt. If one is ever added without lessons it fails here
    // until its phase is declared (below) and the user agrees to list it as planned.
    expect(planned.map((c) => c.id)).toEqual([]);
    for (const c of planned) expect(c.phase).toBeGreaterThanOrEqual(3);
  });
});
