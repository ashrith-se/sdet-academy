import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

/**
 * Master curriculum inventory: the single baseline of every topic required by the three
 * specification documents. Lessons in content/curriculum.json must attach to a topic here.
 * Source files live in content/inventory/*.json; docs/MASTER_CURRICULUM.md is generated from them.
 */
const Id = z.string().regex(/^[a-z0-9-]+$/);
const Source = z.string().regex(/^(MB|EX|EP) /); // MB = Master Brief, EX = Expansion, EP = Execution Prompt

export const Topic = z.object({
  id: Id,
  title: z.string().min(3),
  stage: z.number().int().min(0).max(23),
  legacyLevels: z.array(z.number().int().min(1).max(24)).min(1),
  tracks: z.enum(['shared', 'js', 'ts', 'both']), // both = separate JS and TS exercises/evidence
  phase: z.number().int().min(2).max(8),
  depthTarget: z.enum(['hands-on', 'content', 'outline']),
  subtopics: z.array(z.string()).min(1),
  practice: z.array(z.string()).min(1),
  skills: z.array(Id).min(1),
  sources: z.array(Source).min(1),
  deferredReason: z.string().optional(),
  note: z.string().optional(),
});
export type Topic = z.infer<typeof Topic>;

export const InventorySkill = z.object({
  id: Id,
  n: z.string(),
  name: z.string(),
  tracking: z.enum(['shared', 'per-language', 'js', 'ts']),
  category: z.string(),
  source: z.string(),
  aliasOf: z.array(Id).optional(),
});
export type InventorySkill = z.infer<typeof InventorySkill>;

const Stage = z.object({ stage: z.number().int(), title: z.string(), section: z.string(), phase: z.number().int(), source: z.string() });
const Level = z.object({ level: z.number().int(), title: z.string(), outcome: z.string(), topics: z.array(Id), excluded: z.string().optional() });
export const Project = z.object({
  id: Id, n: z.number().int(), title: z.string(), phase: z.number().int(), depthTarget: z.enum(['hands-on', 'content', 'outline']),
  mbProject: z.number().int().nullable(), scope: z.string(), sources: z.array(Source).min(1), topics: z.array(Id), note: z.string().optional(),
});
export type Project = z.infer<typeof Project>;
const Gate = z.object({ id: Id, title: z.string(), phase: z.number().int(), source: z.string(), topics: z.array(Id) });
const Assessments = z.object({
  projectRequirements: z.array(z.string()),
  graduationEvidence: z.array(Gate),
  readinessGates: z.array(z.object({ id: Id, area: z.string(), source: z.string() })),
  interviewBands: z.array(z.object({ id: Id, label: z.string() })),
  interviewAreas: z.array(z.string()),
  interviewFeatures: z.array(z.string()),
  knowledgeLibrary: z.array(z.string()),
  learningModes: z.array(z.string()),
  defectCatalogue: z.array(z.string()),
  lessonTemplateSections: z.array(z.string()),
  engagementFeatures: z.array(z.string()),
});

export interface Inventory {
  stages: z.infer<typeof Stage>[];
  levels: z.infer<typeof Level>[];
  skills: InventorySkill[];
  topics: Topic[];
  projects: Project[];
  assessments: z.infer<typeof Assessments>;
}

const TOPIC_FILES = ['topics-foundations.json', 'topics-playwright.json', 'topics-labs.json', 'topics-enterprise.json'];

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function loadInventory(contentDir: string): Inventory {
  const dir = path.join(contentDir, 'inventory');
  const structure = z.object({ stages: z.array(Stage), levels: z.array(Level) }).parse(readJson(path.join(dir, 'structure.json')));
  return {
    ...structure,
    skills: z.array(InventorySkill).parse(readJson(path.join(dir, 'skills.json'))),
    topics: TOPIC_FILES.flatMap((f) => z.array(Topic).parse(readJson(path.join(dir, f)))),
    projects: z.array(Project).parse(readJson(path.join(dir, 'projects.json'))),
    assessments: Assessments.parse(readJson(path.join(dir, 'assessments.json'))),
  };
}

export interface LessonRef { id: string; depth: 'hands-on' | 'content' | 'outline'; topic?: string }

/** Returns human-readable problems; an empty array means the baseline is internally consistent. */
export function checkInventory(inv: Inventory, lessons: LessonRef[]): string[] {
  const problems: string[] = [];
  const topicIds = new Set<string>();
  for (const t of inv.topics) {
    if (topicIds.has(t.id)) problems.push(`duplicate topic id ${t.id}`);
    topicIds.add(t.id);
  }
  const skillIds = new Set(inv.skills.map((s) => s.id));
  if (skillIds.size !== inv.skills.length) problems.push('duplicate skill id');
  for (const s of inv.skills) for (const a of s.aliasOf ?? []) if (!skillIds.has(a)) problems.push(`skill ${s.id} aliases unknown skill ${a}`);

  const stageSet = new Set(inv.stages.map((s) => s.stage));
  for (let n = 0; n <= 23; n++) {
    if (!stageSet.has(n)) problems.push(`stage ${n} missing from structure.json`);
    if (!inv.topics.some((t) => t.stage === n)) problems.push(`stage ${n} has no topics`);
  }
  for (let n = 1; n <= 24; n++) {
    if (!inv.levels.some((l) => l.level === n)) problems.push(`original level ${n} missing from structure.json`);
    const lv = inv.levels.find((l) => l.level === n);
    if (lv?.excluded !== undefined) {
      if (lv.excluded.length < 20) problems.push(`level ${n} is excluded without a recorded reason`);
      if (inv.topics.some((t) => t.legacyLevels.length === 1 && t.legacyLevels[0] === n)) problems.push(`level ${n} is excluded but a topic maps only to it`);
    } else if (!inv.topics.some((t) => t.legacyLevels.includes(n))) problems.push(`original level ${n} is not mapped by any topic`);
  }
  for (const l of inv.levels) for (const id of l.topics) if (!topicIds.has(id)) problems.push(`level ${l.level} references unknown topic ${id}`);

  for (const t of inv.topics) {
    for (const s of t.skills) if (!skillIds.has(s)) problems.push(`topic ${t.id} references unknown skill ${s}`);
    if (t.stage <= 5 && t.phase !== 2) problems.push(`topic ${t.id}: stages 0-5 belong to phase 2`);
    if (t.tracks === 'js' && t.stage !== 2) problems.push(`topic ${t.id}: js-only track outside stage 2`);
    if (t.tracks === 'ts' && t.stage !== 3) problems.push(`topic ${t.id}: ts-only track outside stage 3`);
    if (t.depthTarget !== 'hands-on' && !t.note && !t.deferredReason && !t.practice.length) problems.push(`topic ${t.id}: non-hands-on depth needs a reason`);
  }
  // Every non-alias skill must be exercised by at least one topic, or nothing could ever give it evidence.
  const covered = new Set(inv.topics.flatMap((t) => t.skills));
  for (const s of inv.skills) {
    if (s.aliasOf) continue;
    if (!covered.has(s.id)) problems.push(`skill ${s.id} is not covered by any topic`);
  }
  // Every lesson declares exactly one inventory topic.
  for (const l of lessons) {
    if (!l.topic) problems.push(`lesson ${l.id} has no topic`);
    else if (!topicIds.has(l.topic)) problems.push(`lesson ${l.id} references unknown topic ${l.topic}`);
  }

  for (const p of inv.projects) for (const id of p.topics) if (!topicIds.has(id)) problems.push(`project ${p.id} references unknown topic ${id}`);
  if (inv.projects.length !== 10) problems.push(`expected 10 projects (EX §28), found ${inv.projects.length}`);
  for (const mb of [1, 2, 3, 4, 5]) if (!inv.projects.some((p) => p.mbProject === mb)) problems.push(`Master Brief project ${mb} is not mapped`);
  for (const g of inv.assessments.graduationEvidence) for (const id of g.topics) if (!topicIds.has(id)) problems.push(`graduation item ${g.id} references unknown topic ${id}`);
  if (inv.assessments.graduationEvidence.length !== 12) problems.push('graduation evidence must have the 12 items of MB §9.1');
  if (inv.assessments.readinessGates.length !== 13) problems.push('readiness gates must have the 13 items of EX §29');
  if (inv.assessments.interviewAreas.length !== 15) problems.push('interview areas must have the 15 areas of EX §29');
  if (inv.assessments.defectCatalogue.length !== 8) problems.push('defect catalogue must have the 8 defects of MB §6.8');
  return problems;
}

const PHASE_NAMES: Record<number, string> = { 2: 'Foundations', 3: 'Playwright Academy', 4: 'Specialised labs', 5: 'Skill Mastery', 6: 'Enterprise SDET and projects', 7: 'Interview Centre', 8: 'Hardening' };

/** Deterministic Markdown; docs/MASTER_CURRICULUM.md must equal this output (checked by a test). */
export function renderInventoryDoc(inv: Inventory, lessons: LessonRef[]): string {
  const depthOf = new Map(lessons.map((l) => [l.id, l.depth]));
  const out: string[] = [];
  out.push('# Master Curriculum Inventory', '');
  out.push('_Generated from `content/inventory/*.json` by `npm run curriculum:doc`. Do not edit by hand: edit the JSON and regenerate._', '');
  out.push('This is the curriculum baseline. Every topic required by the Master Brief (MB), the Expansion (EX) and the Execution Prompt (EP) is listed here with its build phase. A topic is only "done" when a lesson attached to it exists at the stated depth; the **Built** column reflects the real lessons in `content/curriculum.json`.', '');
  const lessonsOf = (id: string) => lessons.filter((l) => l.topic === id);
  const built = inv.topics.filter((t) => lessonsOf(t.id).length > 0).length;
  out.push(`**Totals:** ${inv.topics.length} topics, ${inv.skills.length} skills, ${inv.projects.length} projects. Topics with a built lesson: ${built}. Topics not yet built: ${inv.topics.length - built}.`, '');

  out.push('## Phase map', '', '| Phase | Name | Topics |', '|---|---|---|');
  for (const p of [2, 3, 4, 5, 6, 7, 8]) {
    const n = inv.topics.filter((t) => t.phase === p).length;
    out.push(`| ${p} | ${PHASE_NAMES[p]} | ${n || '(see other sections)'} |`);
  }
  out.push('', '## Original Level 1-24 mapping (nothing dropped silently)', '', '| Level | Title | Practical outcome | Topics mapping to it |', '|---|---|---|---|');
  for (const l of inv.levels) {
    const ids = inv.topics.filter((t) => t.legacyLevels.includes(l.level)).map((t) => t.id);
    out.push(`| ${l.level} | ${l.title} | ${l.outcome} | ${l.excluded ? `EXCLUDED: ${l.excluded}` : `${ids.length} topics`} |`);
  }

  out.push('', '## Skills registry (EX §30.2 plus audit additions)', '', '| ID | # | Skill | Tracking | Covered by topics |', '|---|---|---|---|---|');
  for (const s of inv.skills) {
    const cov = s.aliasOf ? `alias of ${s.aliasOf.join(', ')}` : String(inv.topics.filter((t) => t.skills.includes(s.id)).length);
    out.push(`| ${s.id} | ${s.n} | ${s.name} | ${s.tracking} | ${cov} |`);
  }

  for (const st of inv.stages) {
    const topics = inv.topics.filter((t) => t.stage === st.stage);
    out.push('', `## Stage ${st.stage}: ${st.title}`, '', `Section: \`${st.section}\` · Build phase: ${st.phase} · Source: ${st.source}`, '');
    for (const t of topics) {
      const lesson = lessonsOf(t.id).map((l) => `${l.id} (${depthOf.get(l.id)})`).join(', ') || 'not built';
      out.push(`### ${t.id}: ${t.title}`, '');
      out.push(`- Phase ${t.phase} · target depth: ${t.depthTarget} · tracks: ${t.tracks} · original levels: ${t.legacyLevels.join(', ')} · Built: ${lesson}`);
      out.push(`- Skills: ${t.skills.join(', ')} · Sources: ${t.sources.join(', ')}`);
      if (t.deferredReason) out.push(`- Deferred: ${t.deferredReason}`);
      if (t.note) out.push(`- Note: ${t.note}`);
      out.push(`- Subtopics: ${t.subtopics.join('; ')}`);
      out.push(`- Practice and assessment: ${t.practice.join('; ')}`, '');
    }
  }

  out.push('## Projects (EX §28; Master Brief Level 21 projects mapped)', '', '| # | Project | MB project | Phase | Depth target | Scope |', '|---|---|---|---|---|---|');
  for (const p of inv.projects) out.push(`| ${p.n} | ${p.title} | ${p.mbProject ?? '-'} | ${p.phase} | ${p.depthTarget} | ${p.scope}${p.note ? ` (${p.note})` : ''} |`);
  out.push('', `Every project needs: ${inv.assessments.projectRequirements.join(', ')}.`);

  const a = inv.assessments;
  out.push('', '## Graduation evidence (MB §9.1)', '', '| ID | Evidence | Phase |', '|---|---|---|');
  for (const g of a.graduationEvidence) out.push(`| ${g.id} | ${g.title} | ${g.phase} |`);
  out.push('', '## Interview readiness gates (EX §29)', '', a.readinessGates.map((g) => `- ${g.area}`).join('\n'));
  out.push('', '## Interview Centre scope', '', `Bands: ${a.interviewBands.map((b) => b.label).join('; ')}.`, '', 'Areas:', a.interviewAreas.map((x) => `- ${x}`).join('\n'), '', 'Required behaviour:', a.interviewFeatures.map((x) => `- ${x}`).join('\n'));
  out.push('', '## Learning-experience requirements (user decision 2026-11-22)', '', a.engagementFeatures.map((x) => `- ${x}`).join('\n'));
  out.push('', '## Cross-cutting content requirements', '', `- Learning modes (MB §3.2): ${a.learningModes.join(', ')}`, `- Knowledge Library collections (MB §5.6): ${a.knowledgeLibrary.join(', ')}`, `- Authored defect catalogue (MB §6.8, no AI needed): ${a.defectCatalogue.join('; ')}`, `- Lesson template sections (EX §31): ${a.lessonTemplateSections.join('; ')}`, '');
  return out.join('\n');
}
