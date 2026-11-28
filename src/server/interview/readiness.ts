import fs from 'node:fs';
import { z } from 'zod';
import type { ExerciseDef, LessonMeta, MasteryState, Skill, SkillStatus } from '../../shared/schemas.js';
import type { StoredEvent } from '../persistence/index.js';
import { answerEvents, mockEvents, RESULT_POINTS } from './logic.js';

export const READINESS_DISCLAIMER = 'Evidence of practice, not a guarantee of interview success or a job.';

const State = z.enum(['not-started', 'learning', 'practising', 'competent', 'advanced', 'mastered']);
const Id = z.string().regex(/^[a-z0-9-]+$/);
export const GateRule = z.object({
  id: z.string().regex(/^r\d{2}$/),
  area: z.string().min(2),
  skills: z.array(Id),
  minState: State.default('competent'),
  lessons: z.array(Id).optional(),
  note: z.string().min(5),
});
export const GraduationRule = z.discriminatedUnion('type', [
  z.object({ type: z.literal('lesson-complete'), lessonIds: z.array(Id).min(1) }),
  z.object({ type: z.literal('exercise-validated'), exerciseIds: z.array(Id).min(1) }),
  z.object({ type: z.literal('skill-state'), skills: z.array(Id).min(1), minState: State.default('competent') }),
  z.object({ type: z.literal('mocks'), min: z.number().int().min(1) }),
  z.object({ type: z.literal('interview-score'), minPct: z.number().min(0).max(100), minAnswered: z.number().int().min(1) }),
]);
export const GraduationDef = z.object({ id: z.string().regex(/^g\d{2}$/), title: z.string().min(3), rule: GraduationRule });
export const ReadinessFile = z.object({ gates: z.array(GateRule), graduation: z.array(GraduationDef) });
export type ReadinessFile = z.infer<typeof ReadinessFile>;
export type GraduationDef = z.infer<typeof GraduationDef>;

export function loadReadiness(file: string): ReadinessFile {
  if (!fs.existsSync(file)) return { gates: [], graduation: [] };
  const r = ReadinessFile.safeParse(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (!r.success) throw new Error(`readiness.json is invalid: ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  return r.data;
}

/** Every skill, lesson and exercise id used by the rules must exist. */
export function readinessProblems(f: ReadinessFile, known: { skills: Set<string>; lessons: Set<string>; exercises: Set<string> }): string[] {
  const out: string[] = [];
  const chk = (where: string, kind: 'skills' | 'lessons' | 'exercises', ids: string[] = []) => {
    for (const id of ids) if (!known[kind].has(id)) out.push(`readiness.json ${where}: unknown ${kind.slice(0, -1)} ${id}`);
  };
  for (const g of f.gates) {
    chk(g.id, 'skills', g.skills);
    chk(g.id, 'lessons', g.lessons);
  }
  for (const g of f.graduation) {
    const r = g.rule;
    if (r.type === 'lesson-complete') chk(g.id, 'lessons', r.lessonIds);
    else if (r.type === 'exercise-validated') chk(g.id, 'exercises', r.exerciseIds);
    else if (r.type === 'skill-state') chk(g.id, 'skills', r.skills);
  }
  return out;
}

export type Status = 'met' | 'partial' | 'not-met';
export type ReadinessItem = { id: string; title: string; status: Status; evidence: string[]; missing: string[]; note?: string };
export type ReadinessReport = { disclaimer: string; gates: ReadinessItem[]; graduation: ReadinessItem[]; counts: { gatesMet: number; gatesTotal: number; graduationMet: number; graduationTotal: number } };

const ORDER: MasteryState[] = ['not-started', 'learning', 'practising', 'competent', 'advanced', 'mastered'];
const rank = (s: MasteryState) => ORDER.indexOf(s);
const LANG = { js: 'JavaScript', ts: 'TypeScript', shared: 'both languages' } as const;

function statusOf(done: number, total: number): Status {
  if (total === 0) return 'not-met';
  return done === total ? 'met' : done === 0 ? 'not-met' : 'partial';
}

export type ReadinessInput = {
  file: ReadinessFile;
  skills: Skill[];
  lessons: LessonMeta[];
  exercises: ExerciseDef[];
  mastery: SkillStatus[];
  events: StoredEvent[];
};

export function evaluateReadiness(input: ReadinessInput): ReadinessReport {
  const { events } = input;
  const skillName = new Map(input.skills.map((s) => [s.id, s.name]));
  const lessonTitle = new Map(input.lessons.map((l) => [l.id, l.title]));
  const exTitle = new Map(input.exercises.map((e) => [e.id, e.title]));
  const completed = new Set(events.filter((e) => e.type === 'lesson-complete').map((e) => (e as { lessonId: string }).lessonId));
  const validated = new Set<string>();
  for (const e of events) if (e.type === 'attempt' && e.attempt.validated && e.attempt.status === 'passed') validated.add(e.attempt.exerciseId);

  /** A skill counts when any language entry reaches the state. Returns the best entry for the evidence text. */
  const skillCheck = (id: string, min: MasteryState) => {
    const entries = input.mastery.filter((m) => m.skillId === id);
    const best = [...entries].sort((a, b) => rank(b.state) - rank(a.state))[0];
    const name = skillName.get(id) ?? id;
    if (!best || best.state === 'not-started') return { ok: false, text: `${name}: no evidence yet` };
    const ok = rank(best.state) >= rank(min);
    return { ok, text: `${name}: ${best.state} (${LANG[best.language]})` };
  };

  const gates = input.file.gates.map((g): ReadinessItem => {
    const evidence: string[] = [];
    const missing: string[] = [];
    let done = 0;
    let total = 0;
    for (const s of g.skills) {
      total++;
      const c = skillCheck(s, g.minState);
      if (c.ok) {
        done++;
        evidence.push(c.text);
      } else missing.push(`${c.text}. Needs ${g.minState} or higher.`);
    }
    for (const l of g.lessons ?? []) {
      total++;
      const t = lessonTitle.get(l) ?? l;
      if (completed.has(l)) {
        done++;
        evidence.push(`Lesson completed: ${t}`);
      } else missing.push(`Complete the lesson: ${t}`);
    }
    return { id: g.id, title: g.area, status: statusOf(done, total), evidence, missing, note: g.note };
  });

  const graduation = input.file.graduation.map((g): ReadinessItem => {
    const evidence: string[] = [];
    const missing: string[] = [];
    let done = 0;
    let total = 0;
    const r = g.rule;
    if (r.type === 'lesson-complete') {
      for (const l of r.lessonIds) {
        total++;
        const t = lessonTitle.get(l) ?? l;
        if (completed.has(l)) {
          done++;
          evidence.push(`Lesson completed: ${t}`);
        } else missing.push(`Complete the lesson: ${t}`);
      }
    } else if (r.type === 'exercise-validated') {
      for (const x of r.exerciseIds) {
        total++;
        const t = exTitle.get(x) ?? x;
        if (validated.has(x)) {
          done++;
          evidence.push(`Exercise validated: ${t}`);
        } else missing.push(`Pass the exercise with validation: ${t}`);
      }
    } else if (r.type === 'skill-state') {
      for (const s of r.skills) {
        total++;
        const c = skillCheck(s, r.minState);
        if (c.ok) {
          done++;
          evidence.push(c.text);
        } else missing.push(`${c.text}. Needs ${r.minState} or higher.`);
      }
    } else if (r.type === 'mocks') {
      total = r.min;
      const n = mockEvents(events).filter((m) => m.questions.answered > 0 || m.roundAttempted || m.verbal.pointsChecked > 0).length;
      done = Math.min(n, r.min);
      evidence.push(`Completed mock interviews: ${n}`);
      if (n < r.min) missing.push(`Complete ${r.min - n} more mock interview${r.min - n === 1 ? '' : 's'} (${r.min} needed).`);
    } else {
      const a = answerEvents(events);
      const score = a.length ? Math.round((a.reduce((n, e) => n + RESULT_POINTS[e.result], 0) / a.length) * 100) : 0;
      total = 2;
      evidence.push(`Interview answers: ${a.length}, score ${score}% (open questions are self-rated)`);
      if (a.length >= r.minAnswered) done++;
      else missing.push(`Answer ${r.minAnswered - a.length} more interview question${r.minAnswered - a.length === 1 ? '' : 's'} (${r.minAnswered} needed).`);
      if (a.length > 0 && score >= r.minPct) done++;
      else missing.push(`Reach an interview score of ${r.minPct}% or more.`);
    }
    return { id: g.id, title: g.title, status: statusOf(done, total), evidence, missing };
  });

  return {
    disclaimer: READINESS_DISCLAIMER,
    gates,
    graduation,
    counts: {
      gatesMet: gates.filter((g) => g.status === 'met').length,
      gatesTotal: gates.length,
      graduationMet: graduation.filter((g) => g.status === 'met').length,
      graduationTotal: graduation.length,
    },
  };
}
