/**
 *   npx tsx scripts/readability.ts            -> prints totals and the worst files
 *   npx tsx scripts/readability.ts --baseline -> writes tests/content/readability-baseline.json, but ONLY ever lowers an
 *                                                existing entry (a ratchet); new/unknown files get their real debt.
 *   npx tsx scripts/readability.ts --show <path-prefix> -> prints the offending sentences for files starting with the prefix
 */
import fs from 'node:fs';
import path from 'node:path';
import { collectLearnerTexts, debtByFile, scoreText, type FileDebt } from '../src/server/content/readability.js';

const contentDir = path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content');
const baselinePath = path.resolve('tests/content/readability-baseline.json');
const texts = collectLearnerTexts(contentDir);
const debt = debtByFile(texts);

if (process.argv.includes('--show')) {
  const prefix = process.argv[process.argv.indexOf('--show') + 1] ?? '';
  for (const [file, text] of texts) {
    if (!file.startsWith(prefix)) continue;
    const s = scoreText(text);
    for (const b of s.banned) console.log(`${file}  [banned: ${b.phrase}]  ${b.sentence.slice(0, 200)}`);
    for (const l of s.long) console.log(`${file}  [${l.words} words]  ${l.sentence.slice(0, 200)}`);
  }
  process.exit(0);
}

if (process.argv.includes('--baseline')) {
  const old: Record<string, FileDebt> = fs.existsSync(baselinePath) ? JSON.parse(fs.readFileSync(baselinePath, 'utf8')) : {};
  const next: Record<string, FileDebt> = {};
  for (const [file, d] of Object.entries(debt)) {
    const o = old[file];
    next[file] = o ? { banned: Math.min(o.banned, d.banned), long: Math.min(o.long, d.long) } : d;
  }
  fs.writeFileSync(baselinePath, JSON.stringify(next, null, 1) + '\n');
  console.log(`baseline written: ${Object.keys(next).length} files with debt`);
}

const totals = Object.values(debt).reduce((a, d) => ({ banned: a.banned + d.banned, long: a.long + d.long }), { banned: 0, long: 0 });
console.log(`files scanned: ${texts.size}; files with debt: ${Object.keys(debt).length}; banned phrases: ${totals.banned}; sentences over 30 words: ${totals.long}`);
const worst = Object.entries(debt).sort((a, b) => b[1].banned * 3 + b[1].long - (a[1].banned * 3 + a[1].long)).slice(0, 12);
for (const [f, d] of worst) console.log(`  ${f}: banned ${d.banned}, long ${d.long}`);
