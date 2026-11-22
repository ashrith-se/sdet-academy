import fs from 'node:fs';
import path from 'node:path';
import { Curriculum, ExerciseDef, LessonMeta, Quiz, type QuizPublic, type Language, type Skill } from '../../shared/schemas.js';
import { z } from 'zod';
import { loadInventory, type InventorySkill } from './inventory.js';

const ID = /^[a-z0-9-]+$/;

export interface ContentStore {
  curriculum: Curriculum;
  skills: Skill[];
  exercises: ExerciseDef[];
  quizzes: Quiz[];
  quiz(id: string): Quiz | undefined;
  quizPublic(id: string): QuizPublic | undefined;
  lesson(id: string): { meta: LessonMeta; markdown: string } | undefined;
  exercise(id: string): ExerciseDef | undefined;
  starter(id: string, lang: Language): string | undefined;
  solution(id: string, lang: Language): string | undefined;
}

function readIf(file: string): string | undefined {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : undefined;
}

/** Expands the inventory skill registry into the Skill list used by mastery. Per-language skills become a JS entry and a TS entry; aliases are umbrella labels and get no entry of their own. */
export function skillsFromInventory(skills: InventorySkill[]): Skill[] {
  const out: Skill[] = [];
  for (const s of skills) {
    if (s.aliasOf) continue;
    if (s.tracking === 'per-language') {
      out.push({ id: s.id, name: s.name, category: s.category, language: 'js' });
      out.push({ id: s.id, name: s.name, category: s.category, language: 'ts' });
    } else out.push({ id: s.id, name: s.name, category: s.category, language: s.tracking });
  }
  return out;
}

/** Loads and validates all content eagerly; throws with a clear message on any schema/reference error. */
export function loadContent(contentDir: string): ContentStore {
  const curriculum = Curriculum.parse(JSON.parse(fs.readFileSync(path.join(contentDir, 'curriculum.json'), 'utf8')));
  // Parallel authors add lessons as fragments (content/curriculum.d/*.json = { "lessons": [...] }) so nobody edits a shared file.
  const fragDir = path.join(contentDir, 'curriculum.d');
  if (fs.existsSync(fragDir)) {
    for (const name of fs.readdirSync(fragDir).filter((n) => n.endsWith('.json')).sort()) {
      const frag = z.object({ lessons: z.array(LessonMeta) }).parse(JSON.parse(fs.readFileSync(path.join(fragDir, name), 'utf8')));
      curriculum.lessons.push(...frag.lessons);
    }
  }
  const seenLessons = new Set<string>();
  for (const l of curriculum.lessons) {
    if (seenLessons.has(l.id)) throw new Error(`duplicate lesson id ${l.id}`);
    seenLessons.add(l.id);
  }
  const inventory = loadInventory(contentDir);
  const sharedTopics = new Set(inventory.topics.filter((t) => t.tracks === 'shared').map((t) => t.id));
  for (const l of curriculum.lessons) if (l.topic && sharedTopics.has(l.topic)) l.shared = true;
  const skills = skillsFromInventory(inventory.skills);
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

  const quizzes: Quiz[] = [];
  const qDir = path.join(contentDir, 'quizzes');
  if (fs.existsSync(qDir)) {
    for (const name of fs.readdirSync(qDir).filter((n) => n.endsWith('.json')).sort()) {
      const q = Quiz.parse(JSON.parse(fs.readFileSync(path.join(qDir, name), 'utf8')));
      if (`${q.id}.json` !== name) throw new Error(`quiz file ${name} != id ${q.id}`);
      if (!lessonIds.has(q.lessonId)) throw new Error(`quiz ${q.id}: unknown lesson ${q.lessonId}`);
      for (const sk of q.skills) if (!skillIds.has(sk)) throw new Error(`quiz ${q.id}: unknown skill ${sk}`);
      const qids = new Set<string>();
      for (const qu of q.questions) {
        if (qids.has(qu.id)) throw new Error(`quiz ${q.id}: duplicate question ${qu.id}`);
        qids.add(qu.id);
        if (qu.answer.some((a) => a >= qu.options.length)) throw new Error(`quiz ${q.id}/${qu.id}: answer index out of range`);
        if (qu.type === 'single' && qu.answer.length !== 1) throw new Error(`quiz ${q.id}/${qu.id}: single needs exactly one answer`);
      }
      quizzes.push(q);
    }
  }
  const byQuiz = new Map(quizzes.map((q) => [q.id, q]));

  for (const l of curriculum.lessons) {
    if (!ID.test(l.id)) throw new Error(`bad lesson id ${l.id}`);
    for (const p of l.prerequisites) if (!lessonIds.has(p)) throw new Error(`lesson ${l.id}: unknown prerequisite ${p}`);
    for (const s of l.skills) if (!skillIds.has(s)) throw new Error(`lesson ${l.id}: unknown skill ${s}`);
    for (const e of l.exerciseIds) if (!exIds.has(e)) throw new Error(`lesson ${l.id}: unknown exercise ${e}`);
    if (!fs.existsSync(path.join(contentDir, 'lessons', `${l.id}.md`))) throw new Error(`lesson ${l.id}: missing markdown`);
    if (l.quizId && !byQuiz.has(l.quizId)) throw new Error(`lesson ${l.id}: unknown quiz ${l.quizId}`);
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
    quizzes,
    quiz: (id) => byQuiz.get(id),
    quizPublic(id) {
      const q = byQuiz.get(id);
      if (!q) return undefined;
      return { id: q.id, lessonId: q.lessonId, title: q.title, questions: q.questions.map(({ id: qid, type, prompt, options }) => ({ id: qid, type, prompt, options })) };
    },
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
