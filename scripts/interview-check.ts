/**
 * Checks Interview Centre and Knowledge Library content (Phase 7).
 *   npx tsx scripts/interview-check.ts [rootDir]        rootDir defaults to content/ ; an author overlay is content/_wip/<author>
 * Looks at <root>/interview/*.json (one file per area) and <root>/library/<collection>/<id>.md (front matter + markdown).
 * Exit code 1 when anything is wrong. Also used by tests/content/interview.test.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { INTERVIEW_AREAS, InterviewFile, LIBRARY_COLLECTIONS, LibraryMeta, MockDef } from '../src/shared/schemas.js';

export function parseFrontMatter(text: string): { meta: Record<string, string>; body: string } | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1]!.split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2]! };
}

export function checkInterviewContent(root: string, knownSkills: Set<string>, knownLessons: Set<string>): { problems: string[]; questions: number; entries: number } {
  const problems: string[] = [];
  let questions = 0;
  let entries = 0;
  const ids = new Set<string>();
  const dir = path.join(root, 'interview');
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const full = path.join(dir, f);
      let json: unknown;
      try {
        json = JSON.parse(fs.readFileSync(full, 'utf8'));
      } catch (e) {
        problems.push(`${f}: invalid JSON (${e instanceof Error ? e.message : String(e)})`);
        continue;
      }
      if (f === 'mocks.json') {
        const arr = (json as { mocks?: unknown[] }).mocks ?? [];
        for (const m of arr) {
          const p = MockDef.safeParse(m);
          if (!p.success) problems.push(`mocks.json: ${p.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
          else if (!knownLessons.has(p.data.roundLessonId)) problems.push(`mocks.json: ${p.data.id} round lesson ${p.data.roundLessonId} does not exist`);
        }
        continue;
      }
      if (f === 'readiness.json') continue; // checked by the server loader test
      const p = InterviewFile.safeParse(json);
      if (!p.success) {
        problems.push(`${f}: ${p.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
        continue;
      }
      // an area may have extra files named <area>-<word>.json (for example js-async-lead.json)
      if (f.replace(/(-[a-z0-9]+)?\.json$/, '') !== p.data.area && f.replace(/\.json$/, '') !== p.data.area) problems.push(`${f}: file name must be <area>.json or <area>-<word>.json (${p.data.area})`);
      for (const q of p.data.questions) {
        questions++;
        if (q.area !== p.data.area) problems.push(`${q.id}: area ${q.area} differs from file area ${p.data.area}`);
        if (ids.has(q.id)) problems.push(`${q.id}: duplicate question id`);
        ids.add(q.id);
        for (const s of q.skills) if (knownSkills.size && !knownSkills.has(s)) problems.push(`${q.id}: unknown skill ${s}`);
      }
    }
  }
  const lib = path.join(root, 'library');
  if (fs.existsSync(lib)) {
    const libIds = new Set<string>();
    for (const c of fs.readdirSync(lib, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      if (!(LIBRARY_COLLECTIONS as readonly string[]).includes(c.name)) {
        problems.push(`library/${c.name}: unknown collection`);
        continue;
      }
      for (const f of fs.readdirSync(path.join(lib, c.name)).filter((x) => x.endsWith('.md'))) {
        entries++;
        const fm = parseFrontMatter(fs.readFileSync(path.join(lib, c.name, f), 'utf8'));
        if (!fm) {
          problems.push(`library/${c.name}/${f}: missing front matter (--- title/tags ---)`);
          continue;
        }
        const id = f.replace(/\.md$/, '');
        const p = LibraryMeta.safeParse({ id, collection: c.name, title: fm.meta.title, tags: (fm.meta.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean) });
        if (!p.success) problems.push(`library/${c.name}/${f}: ${p.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
        if (libIds.has(id)) problems.push(`library/${c.name}/${f}: duplicate entry id ${id}`);
        libIds.add(id);
        if (fm.body.trim().length < 80) problems.push(`library/${c.name}/${f}: body too short`);
      }
    }
  }
  return { problems, questions, entries };
}

// CLI
if (process.argv[1] && /interview-check\.[tj]s$/.test(process.argv[1])) {
  const root = path.resolve(process.argv[2] ?? 'content');
  const skillsFile = path.resolve('content/inventory/skills.json');
  const raw = JSON.parse(fs.readFileSync(skillsFile, 'utf8')) as { id: string }[] | { skills: { id: string }[] };
  const skills = new Set((Array.isArray(raw) ? raw : raw.skills).map((s) => s.id));
  const lessons = new Set<string>();
  for (const base of [path.resolve('content'), root]) {
    const d = path.join(base, 'lessons');
    if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.md')) lessons.add(f.replace(/\.md$/, ''));
  }
  const r = checkInterviewContent(root, skills, lessons);
  console.log(`areas known: ${INTERVIEW_AREAS.length}; questions: ${r.questions}; library entries: ${r.entries}; problems: ${r.problems.length}`);
  for (const p of r.problems) console.log('  - ' + p);
  process.exit(r.problems.length ? 1 : 0);
}
