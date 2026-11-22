import fs from 'node:fs';
import path from 'node:path';
import { Curriculum, ExerciseDef, Skill, type Language, type LessonMeta } from '../../shared/schemas.js';
import { z } from 'zod';

const ID = /^[a-z0-9-]+$/;

export interface ContentStore {
  curriculum: Curriculum;
  skills: Skill[];
  exercises: ExerciseDef[];
  lesson(id: string): { meta: LessonMeta; markdown: string } | undefined;
  exercise(id: string): ExerciseDef | undefined;
  starter(id: string, lang: Language): string | undefined;
  solution(id: string, lang: Language): string | undefined;
}

function readIf(file: string): string | undefined {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : undefined;
}

/** Loads and validates all content eagerly; throws with a clear message on any schema/reference error. */
export function loadContent(contentDir: string): ContentStore {
  const curriculum = Curriculum.parse(JSON.parse(fs.readFileSync(path.join(contentDir, 'curriculum.json'), 'utf8')));
  const skills = z.array(Skill).parse(JSON.parse(fs.readFileSync(path.join(contentDir, 'skills.json'), 'utf8')));
  const skillIds = new Set(skills.map((s) => s.id));
  const lessonIds = new Set(curriculum.lessons.map((l) => l.id));

  const exercises: ExerciseDef[] = [];
  const exDir = path.join(contentDir, 'exercises');
  if (fs.existsSync(exDir)) {
    for (const name of fs.readdirSync(exDir)) {
      const file = path.join(exDir, name, 'exercise.json');
      if (!fs.existsSync(file)) continue;
      const def = ExerciseDef.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
      if (def.id !== name) throw new Error(`exercise folder "${name}" != id "${def.id}"`);
      exercises.push(def);
    }
  }
  const exIds = new Set(exercises.map((e) => e.id));

  for (const l of curriculum.lessons) {
    if (!ID.test(l.id)) throw new Error(`bad lesson id ${l.id}`);
    for (const p of l.prerequisites) if (!lessonIds.has(p)) throw new Error(`lesson ${l.id}: unknown prerequisite ${p}`);
    for (const s of l.skills) if (!skillIds.has(s)) throw new Error(`lesson ${l.id}: unknown skill ${s}`);
    for (const e of l.exerciseIds) if (!exIds.has(e)) throw new Error(`lesson ${l.id}: unknown exercise ${e}`);
    if (!fs.existsSync(path.join(contentDir, 'lessons', `${l.id}.md`))) throw new Error(`lesson ${l.id}: missing markdown`);
  }
  for (const e of exercises) {
    if (!lessonIds.has(e.lessonId)) throw new Error(`exercise ${e.id}: unknown lesson ${e.lessonId}`);
    for (const s of e.skills) if (!skillIds.has(s)) throw new Error(`exercise ${e.id}: unknown skill ${s}`);
    for (const lang of e.languages) {
      if (!e.learnerFile[lang]) throw new Error(`exercise ${e.id}: no learnerFile for ${lang}`);
      for (const f of ['starter', 'solution']) {
        if (!fs.existsSync(path.join(exDir, e.id, `${f}.${lang}`))) throw new Error(`exercise ${e.id}: missing ${f}.${lang}`);
      }
    }
  }

  const byEx = new Map(exercises.map((e) => [e.id, e]));
  const byLesson = new Map(curriculum.lessons.map((l) => [l.id, l]));
  return {
    curriculum,
    skills,
    exercises,
    lesson(id) {
      const meta = byLesson.get(id);
      if (!meta) return undefined;
      return { meta, markdown: fs.readFileSync(path.join(contentDir, 'lessons', `${id}.md`), 'utf8') };
    },
    exercise: (id) => byEx.get(id),
    starter: (id, lang) => (byEx.has(id) ? readIf(path.join(exDir, id, `starter.${lang}`)) : undefined),
    solution: (id, lang) => (byEx.has(id) ? readIf(path.join(exDir, id, `solution.${lang}`)) : undefined),
  };
}
