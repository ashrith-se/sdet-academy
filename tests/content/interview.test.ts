import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { checkInterviewContent } from '../../scripts/interview-check.js';
import { INTERVIEW_AREAS } from '../../src/shared/schemas.js';
import { loadInventory } from '../../src/server/content/inventory.js';
import { loadContent } from '../../src/server/content/loader.js';
import { loadInterview, loadLibrary } from '../../src/server/content/interview.js';

const CONTENT = path.resolve('content');
const content = loadContent(CONTENT);
const known = {
  skills: new Set(loadInventory(CONTENT).skills.map((s) => s.id)),
  masterySkills: new Set(content.skills.map((s) => s.id)),
  lessons: new Set(content.curriculum.lessons.map((l) => l.id)),
  exercises: new Set(content.exercises.map((e) => e.id)),
};

describe('real interview and library content', () => {
  it('passes the content checker with no problems', () => {
    const r = checkInterviewContent(CONTENT, known.skills, known.lessons);
    expect(r.problems).toEqual([]);
  });
  it('every question file belongs to a known area (<area>.json or <area>-<word>.json), and every area has a base file', () => {
    const dir = path.join(CONTENT, 'interview');
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'mocks.json' && f !== 'readiness.json') : [];
    const areas = INTERVIEW_AREAS as readonly string[];
    for (const f of files) expect(areas.some((a) => f === `${a}.json` || (f.startsWith(`${a}-`) && /^[a-z0-9]+\.json$/.test(f.slice(a.length + 1)))), `${f} is not named after a known area`).toBe(true);
    for (const a of areas) expect(files.includes(`${a}.json`), `area ${a} has no base file`).toBe(true);
  });
  it('loads through the server loaders without error', () => {
    const iv = loadInterview(CONTENT, known);
    const lib = loadLibrary(CONTENT);
    expect(iv.questions.length).toBeGreaterThanOrEqual(0);
    expect(lib.index.collections).toHaveLength(7);
  });
});

describe('content/interview/readiness.json', () => {
  const iv = loadInterview(CONTENT, known);
  const inv = JSON.parse(fs.readFileSync(path.join(CONTENT, 'inventory', 'assessments.json'), 'utf8')) as { readinessGates: { id: string; area: string }[]; graduationEvidence: { id: string; title: string }[] };
  it('has every gate r01-r13 and graduation item g01-g12 from the inventory', () => {
    expect(iv.readiness.gates.map((g) => g.id)).toEqual(inv.readinessGates.map((g) => g.id));
    expect(iv.readiness.graduation.map((g) => g.id)).toEqual(inv.graduationEvidence.map((g) => g.id));
  });
  it('uses only skills, lessons and exercises that exist', () => {
    // loadInterview already fails on unknown ids; check the lists directly as well
    for (const g of iv.readiness.gates) {
      for (const s of g.skills) expect(known.masterySkills.has(s), `${g.id} skill ${s}`).toBe(true);
      for (const l of g.lessons ?? []) expect(known.lessons.has(l), `${g.id} lesson ${l}`).toBe(true);
    }
    for (const g of iv.readiness.graduation) {
      const r = g.rule;
      if (r.type === 'lesson-complete') for (const l of r.lessonIds) expect(known.lessons.has(l), `${g.id} lesson ${l}`).toBe(true);
      if (r.type === 'exercise-validated') for (const x of r.exerciseIds) expect(known.exercises.has(x), `${g.id} exercise ${x}`).toBe(true);
      if (r.type === 'skill-state') for (const s of r.skills) expect(known.masterySkills.has(s), `${g.id} skill ${s}`).toBe(true);
    }
  });
  it('g10 needs three mocks and g12 needs the capstone explain exercise', () => {
    expect(iv.readiness.graduation.find((g) => g.id === 'g10')!.rule).toEqual({ type: 'mocks', min: 3 });
    expect(iv.readiness.graduation.find((g) => g.id === 'g12')!.rule).toEqual({ type: 'exercise-validated', exerciseIds: ['p10-capstone-report-explain-final'] });
  });
});
