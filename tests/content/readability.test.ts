import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { BANNED, MAX_WORDS, collectLearnerTexts, debtByFile, scoreText } from '../../src/server/content/readability.js';

const contentDir = path.resolve(process.env.ACADEMY_CONTENT_DIR ?? 'content');
const baselinePath = path.resolve('tests/content/readability-baseline.json');
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8')) as Record<string, { banned: number; long: number }>;

describe('plain-wording scorer', () => {
  it('flags the exact sentence the user could not follow, and its relatives', () => {
    const s = scoreText('By the end you can tell a text file from a program from an archive, and spot hidden files.');
    expect(s.banned.map((b) => b.phrase)).toEqual(expect.arrayContaining(['tell X from Y', 'spot (verb)']));
    expect(scoreText('By the end you can tell frontend from backend.').banned.length).toBe(1);
  });
  it('does not flag plain wording, code or tables', () => {
    expect(scoreText('You can explain the difference between a text file and a program.').banned).toEqual([]);
    expect(scoreText('```js\nconst tell = "a from b under the hood";\n```').banned).toEqual([]);
    expect(scoreText('| tell a from b | spot |').banned).toEqual([]);
  });
  it('counts sentences longer than the limit', () => {
    const long = Array.from({ length: MAX_WORDS + 5 }, () => 'word').join(' ') + '.';
    expect(scoreText(`Short one. ${long}`).long.length).toBe(1);
    expect(BANNED.length).toBeGreaterThan(10);
  });
});

describe('plain wording across all learner text (ratchet: counts may only go down)', () => {
  const debt = debtByFile(collectLearnerTexts(contentDir));
  it('no file gets worse than its baseline, and new files are clean', () => {
    const worse: string[] = [];
    for (const [file, d] of Object.entries(debt)) {
      const b = baseline[file] ?? { banned: 0, long: 0 };
      if (d.banned > b.banned) worse.push(`${file}: banned phrases ${d.banned} > allowed ${b.banned} (run: npx tsx scripts/readability.ts --show ${file})`);
      if (d.long > b.long) worse.push(`${file}: sentences over ${MAX_WORDS} words ${d.long} > allowed ${b.long}`);
    }
    expect(worse).toEqual([]);
  });
});
