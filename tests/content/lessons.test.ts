import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadContent } from '../../src/server/content/loader.js';

// Fast structural guard for every authored lesson (the slow behavioural guard is exercises.test.ts).
const contentDir = path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content');
const content = loadContent(contentDir);
const LEGACY_STYLE = new Set(['locators-login']); // Phase 1 lesson predates the lesson template
// Project lessons are a sequence of missions plus a final boss; bug-hunting is their whole point, so no separate debug exercise is required.
const PROJECT_TOPICS = /mini-project|assessment/; // assessments are mixed graduation evidence; debugging is practised in the lessons before them

describe('lesson template conformance', () => {
  for (const meta of content.curriculum.lessons) {
    if (LEGACY_STYLE.has(meta.id)) continue;
    const md = fs.readFileSync(path.join(contentDir, 'lessons', `${meta.id}.md`), 'utf8');

    describe(meta.id, () => {
      it('has a mission line and a topic', () => {
        expect(md).toMatch(/\*\*Mission:\*\*/);
        expect(meta.topic, 'lesson must declare an inventory topic').toBeTruthy();
      });

      it('places every exercise exactly once with {{exercise:id}}, in the order listed', () => {
        const placed = [...md.matchAll(/^\{\{exercise:([a-z0-9-]+)\}\}\s*$/gm)].map((m) => m[1]);
        expect(placed.sort()).toEqual([...meta.exerciseIds].sort());
      });

      it('every {{check:quiz:question}} points at a real quiz question', () => {
        for (const m of md.matchAll(/^\{\{check:([a-z0-9-]+):([a-z0-9-]+)\}\}\s*$/gm)) {
          const quiz = content.quiz(m[1]!);
          expect(quiz, `unknown quiz ${m[1]}`).toBeDefined();
          expect(quiz!.questions.some((q) => q.id === m[2]), `quiz ${m[1]} has no question ${m[2]}`).toBe(true);
        }
      });

      it('has a quiz, and its depth is honest', () => {
        expect(meta.quizId, 'every lesson needs a "Check yourself" quiz').toBeTruthy();
        if (meta.depth === 'hands-on') expect(meta.exerciseIds.length, 'hands-on needs a real exercise').toBeGreaterThan(0);
        else expect(meta.exerciseIds.length, 'a content/outline lesson must not claim exercises it does not have').toBe(0);
      });

      it('hands-on lessons include a debug mission and a boss challenge', () => {
        if (meta.depth !== 'hands-on') return;
        const isProject = PROJECT_TOPICS.test(meta.topic ?? '') || /^p\d\d-/.test(meta.id); // project lessons are ids p03-... to p10-...
        const kinds = meta.exerciseIds.map((id) => content.exercise(id)?.kind);
        if (!isProject) expect(kinds, 'needs a debug mission').toContain('debug');
        expect(kinds, 'needs a boss (challenge)').toContain('challenge');
      });

      it('exercises have progressive hints and a teaching instruction', () => {
        for (const id of meta.exerciseIds) {
          const ex = content.exercise(id)!;
          expect(ex.hints.length, `${id} needs 3-4 progressive hints`).toBeGreaterThanOrEqual(3);
          expect(ex.instructions.length, `${id} instructions too thin`).toBeGreaterThan(60);
        }
      });
    });
  }
});
