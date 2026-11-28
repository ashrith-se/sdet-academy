import fs from 'node:fs';
import path from 'node:path';
import { InterviewFile, LIBRARY_COLLECTIONS, LibraryMeta, MockDef, type InterviewQuestion, type LibraryCollection } from '../../shared/schemas.js';
import { checkInterviewContent, parseFrontMatter } from '../../../scripts/interview-check.js';
import { loadReadiness, readinessProblems, type ReadinessFile } from '../interview/readiness.js';

export interface KnownIds {
  /** every skill id in the inventory (umbrella aliases included): allowed in question skill lists */
  skills: Set<string>;
  /** skills that have a mastery entry (aliases excluded): the only ones readiness rules may use. Defaults to `skills`. */
  masterySkills?: Set<string>;
  lessons: Set<string>;
  exercises: Set<string>;
}

export interface InterviewStore {
  questions: InterviewQuestion[];
  mocks: MockDef[];
  readiness: ReadinessFile;
  question(id: string): InterviewQuestion | undefined;
  mock(id: string): MockDef | undefined;
}

/** Loads content/interview. A missing or empty folder is fine (honest empty state); invalid content throws at startup. */
export function loadInterview(contentDir: string, known: KnownIds): InterviewStore {
  const check = checkInterviewContent(contentDir, known.skills, known.lessons);
  const problems = [...check.problems];
  const dir = path.join(contentDir, 'interview');
  const questions: InterviewQuestion[] = [];
  const mocks: MockDef[] = [];
  if (fs.existsSync(dir)) {
    if (problems.length === 0) {
      for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
        if (f === 'readiness.json') continue;
        const json: unknown = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
        if (f === 'mocks.json') mocks.push(...((json as { mocks?: unknown[] }).mocks ?? []).map((m) => MockDef.parse(m)));
        else questions.push(...InterviewFile.parse(json).questions);
      }
    }
    const seen = new Set<string>();
    for (const m of mocks) {
      if (seen.has(m.id)) problems.push(`mocks.json: duplicate mock id ${m.id}`);
      seen.add(m.id);
      if (!m.roundLessonId.startsWith('iv-')) problems.push(`mocks.json: ${m.id} round lesson ${m.roundLessonId} must start with iv-`);
    }
  }
  let readiness: ReadinessFile = { gates: [], graduation: [] };
  try {
    readiness = loadReadiness(path.join(dir, 'readiness.json'));
    problems.push(...readinessProblems(readiness, { ...known, skills: known.masterySkills ?? known.skills }));
  } catch (e) {
    problems.push(e instanceof Error ? e.message : String(e));
  }
  if (problems.length > 0) throw new Error(`Invalid interview content:\n - ${problems.join('\n - ')}`);
  const qById = new Map(questions.map((q) => [q.id, q]));
  const mById = new Map(mocks.map((m) => [m.id, m]));
  return { questions, mocks, readiness, question: (id) => qById.get(id), mock: (id) => mById.get(id) };
}

export const COLLECTION_LABELS: Record<LibraryCollection, string> = {
  'quick-references': 'Quick references',
  'locator-guide': 'Locator guide',
  'assertion-guide': 'Assertion guide',
  'cli-cheat-sheet': 'CLI cheat sheet',
  'common-errors': 'Common errors',
  'framework-patterns': 'Framework patterns',
  'interview-notes': 'Interview notes',
};

export interface LibraryIndex {
  collections: { id: LibraryCollection; label: string; entries: LibraryMeta[] }[];
  total: number;
}
export interface LibraryStore {
  index: LibraryIndex;
  entry(id: string): { meta: LibraryMeta; markdown: string } | undefined;
}

/** Loads content/library/<collection>/<id>.md. Empty or missing folders give empty collections. */
export function loadLibrary(contentDir: string): LibraryStore {
  const problems = checkInterviewContent(contentDir, new Set(), new Set()).problems.filter((p) => p.startsWith('library/'));
  if (problems.length > 0) throw new Error(`Invalid library content:\n - ${problems.join('\n - ')}`);
  const bodies = new Map<string, { meta: LibraryMeta; markdown: string }>();
  const collections = LIBRARY_COLLECTIONS.map((c) => {
    const folder = path.join(contentDir, 'library', c);
    const entries: LibraryMeta[] = [];
    if (fs.existsSync(folder)) {
      for (const f of fs.readdirSync(folder).filter((x) => x.endsWith('.md')).sort()) {
        const fm = parseFrontMatter(fs.readFileSync(path.join(folder, f), 'utf8'))!;
        const meta = LibraryMeta.parse({ id: f.replace(/\.md$/, ''), collection: c, title: fm.meta.title, tags: (fm.meta.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean) });
        entries.push(meta);
        bodies.set(meta.id, { meta, markdown: fm.body });
      }
    }
    return { id: c, label: COLLECTION_LABELS[c], entries };
  });
  return { index: { collections, total: bodies.size }, entry: (id) => bodies.get(id) };
}
