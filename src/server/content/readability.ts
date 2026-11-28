import fs from 'node:fs';
import path from 'node:path';

/**
 * Plain-wording checks for learner-facing text (docs/CONTENT_GUIDE.md section 10).
 * Deliberately simple and explainable: banned idioms and over-long sentences. It cannot judge quality, only catch the
 * patterns that confused the user ("tell a text file from a program from an archive").
 */
export const MAX_WORDS = 30;

export const BANNED: { name: string; re: RegExp }[] = [
  { name: 'tell X from Y', re: /\btell\s+(?:\w+[\s,'`-]+){1,6}?from\b/i },
  { name: 'spot (verb)', re: /\bspot(?:s|ted|ting)?\b(?!\s*-)/i },
  { name: 'rule of thumb', re: /\brules? of thumb\b/i },
  { name: 'under the hood', re: /\bunder the hood\b|\bunder-the-hood\b/i },
  { name: 'gotcha', re: /\bgotchas?\b/i },
  { name: 'out of the box', re: /\bout of the box\b|\bout-of-the-box\b/i },
  { name: 'ballpark', re: /\bballpark\b/i },
  { name: 'silver bullet', re: /\bsilver bullet\b/i },
  { name: 'low-hanging fruit', re: /\blow[- ]hanging fruit\b/i },
  { name: 'in a nutshell', re: /\bin a nutshell\b/i },
  { name: 'at the end of the day', re: /\bat the end of the day\b/i },
  { name: 'piece of cake', re: /\bpiece of cake\b/i },
  { name: 'boils down', re: /\bboil(?:s|ed|ing)? down\b/i },
  { name: 'wrap your head around', re: /\bwrap(?:ping)? (?:your|my) head\b/i },
  { name: 'leverage/utilise', re: /\bleverag(?:e|es|ed|ing)\b|\butili[sz](?:e|es|ed|ing)\b/i },
  { name: 'pick up on', re: /\bpicks? up on\b/i },
  { name: 'footgun', re: /\bfoot-?guns?\b/i },
];

/** Removes things that are not prose: code, tables, diagrams, markers, link targets, HTML-ish tags. */
export function proseOf(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*\{\{[^}]*\}\}\s*$/gm, ' ')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/`[^`\n]*`/g, ' CODE ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[>#\s*-]+/gm, '')
    .replace(/\*\*|__/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    // a heading, list item or paragraph is its own sentence for a reader, even without end punctuation
    .map((line) => (/[.!?]["')\]]*$/.test(line) ? line : `${line}.`))
    .map((line) => line.replace(/\s+/g, ' '))
    .join('\n');
}

export function sentencesOf(prose: string): string[] {
  return prose
    .split('\n')
    .flatMap((line) => line.split(/(?<=[.!?]["')\]]*)\s+(?=[A-Z0-9"'(])/))
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export interface ReadabilityScore {
  banned: { phrase: string; sentence: string }[];
  long: { words: number; sentence: string }[];
}

export function scoreText(markdown: string): ReadabilityScore {
  const prose = proseOf(markdown);
  const sentences = sentencesOf(prose);
  const banned: ReadabilityScore['banned'] = [];
  const long: ReadabilityScore['long'] = [];
  for (const sentence of sentences) {
    for (const b of BANNED) if (b.re.test(sentence)) banned.push({ phrase: b.name, sentence });
    const words = sentence.split(/\s+/).filter(Boolean).length;
    if (words > MAX_WORDS) long.push({ words, sentence });
  }
  return { banned, long };
}

/** All learner-facing text per file, keyed by a repo-relative path. */
export function collectLearnerTexts(contentDir: string): Map<string, string> {
  const out = new Map<string, string>();
  const read = (p: string) => fs.readFileSync(p, 'utf8');
  const lessons = path.join(contentDir, 'lessons');
  if (fs.existsSync(lessons)) for (const f of fs.readdirSync(lessons)) if (f.endsWith('.md')) out.set(`lessons/${f}`, read(path.join(lessons, f)));
  const exDir = path.join(contentDir, 'exercises');
  if (fs.existsSync(exDir)) {
    for (const id of fs.readdirSync(exDir)) {
      const file = path.join(exDir, id, 'exercise.json');
      if (!fs.existsSync(file)) continue;
      const j = JSON.parse(read(file)) as { title?: string; instructions?: string; hints?: string[] };
      out.set(`exercises/${id}`, [j.title ?? '', j.instructions ?? '', ...(j.hints ?? [])].join('\n\n'));
    }
  }
  const qDir = path.join(contentDir, 'quizzes');
  if (fs.existsSync(qDir)) {
    for (const f of fs.readdirSync(qDir)) {
      if (!f.endsWith('.json')) continue;
      const q = JSON.parse(read(path.join(qDir, f))) as { questions: { prompt: string; options: string[]; explanation: string; optionNotes?: Record<string, string> }[] };
      const text = q.questions.map((x) => [x.prompt, ...x.options.map((o) => `${o}.`), x.explanation, ...Object.values(x.optionNotes ?? {})].join('\n\n')).join('\n\n');
      out.set(`quizzes/${f}`, text);
    }
  }
  // Phase 7: the Interview Centre question bank and the Knowledge Library are learner-facing too.
  const ivDir = path.join(contentDir, 'interview');
  if (fs.existsSync(ivDir)) {
    for (const f of fs.readdirSync(ivDir)) {
      if (!f.endsWith('.json') || f === 'readiness.json') continue;
      const j = JSON.parse(read(path.join(ivDir, f))) as {
        questions?: {
          competency?: string; prompt?: string; options?: string[]; explanation?: string; optionNotes?: Record<string, string>;
          keyPoints?: string[]; modelAnswer?: string; commonMistakes?: string[]; followUps?: string[];
        }[];
        mocks?: { title?: string; verbal?: { prompt?: string; keyPoints?: string[] } }[];
      };
      const parts: string[] = [];
      for (const q of j.questions ?? []) {
        parts.push(q.competency ?? '', q.prompt ?? '', ...(q.options ?? []).map((o) => `${o}.`), q.explanation ?? '', ...Object.values(q.optionNotes ?? {}));
        parts.push(...(q.keyPoints ?? []).map((k) => `${k}.`), q.modelAnswer ?? '', ...(q.commonMistakes ?? []), ...(q.followUps ?? []));
      }
      for (const m of j.mocks ?? []) parts.push(m.title ?? '', m.verbal?.prompt ?? '', ...(m.verbal?.keyPoints ?? []).map((k) => `${k}.`));
      out.set(`interview/${f}`, parts.join('\n\n'));
    }
  }
  const libDir = path.join(contentDir, 'library');
  if (fs.existsSync(libDir)) {
    for (const c of fs.readdirSync(libDir, { withFileTypes: true })) {
      if (!c.isDirectory()) continue;
      for (const f of fs.readdirSync(path.join(libDir, c.name))) {
        if (!f.endsWith('.md')) continue;
        const text = read(path.join(libDir, c.name, f)).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
        out.set(`library/${c.name}/${f}`, text);
      }
    }
  }
  return out;
}

export interface FileDebt { banned: number; long: number }
export function debtByFile(texts: Map<string, string>): Record<string, FileDebt> {
  const out: Record<string, FileDebt> = {};
  for (const [file, text] of texts) {
    const s = scoreText(text);
    if (s.banned.length || s.long.length) out[file] = { banned: s.banned.length, long: s.long.length };
  }
  return out;
}
