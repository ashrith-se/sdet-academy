import { describe, expect, it } from 'vitest';
import { parseMarkdown } from '../../src/web/markdown.js';

describe('lesson markers', () => {
  it('parses {{exercise:id}} on its own line', () => {
    const b = parseMarkdown('Intro text.\n{{exercise:s02-closures-counter}}\nAfter.');
    expect(b.map((x) => x.t)).toEqual(['para', 'exercise-marker', 'para']);
    expect(b[1]).toEqual({ t: 'exercise-marker', exerciseId: 's02-closures-counter' });
  });
  it('parses {{check:quiz:question}}', () => {
    const b = parseMarkdown('{{check:s02-closures-quiz:q1}}');
    expect(b).toEqual([{ t: 'check-marker', quizId: 's02-closures-quiz', questionId: 'q1' }]);
  });
  it('leaves malformed or inline markers as plain text (never crashes)', () => {
    const b = parseMarkdown('{{exercise:}}\n\nsee {{exercise:abc}} inline\n\n{{check:onlyquiz}}\n\n{{exercise:Bad Id}}');
    expect(b.every((x) => x.t === 'para')).toBe(true);
  });
  it('keeps unknown ids as markers (the UI shows a notice for them)', () => {
    expect(parseMarkdown('{{exercise:does-not-exist}}')).toEqual([{ t: 'exercise-marker', exerciseId: 'does-not-exist' }]);
  });
  it('renders a diagram fence as a diagram block, other fences stay code', () => {
    const b = parseMarkdown('```diagram\n+---+  +---+\n| A |->| B |\n+---+  +---+\n```\n\n```js\nconst a = 1;\n```');
    expect(b[0]).toEqual({ t: 'diagram', v: '+---+  +---+\n| A |->| B |\n+---+  +---+' });
    expect(b[1]).toEqual({ t: 'code', lang: 'js', v: 'const a = 1;' });
  });
  it('turns labelled blockquotes into callouts', () => {
    const src = [
      '> **Mission:** Read any package.json.',
      '',
      '> **Analogy:** a recipe card.',
      '',
      '> **Common mistake:** forgetting `await`.',
      '',
      '> **Interview connection:** "What is a closure?"',
      '',
      '> **Try this:** change the number.',
    ].join('\n');
    const b = parseMarkdown(src);
    expect(b.map((x) => (x.t === 'callout' ? x.kind : x.t))).toEqual(['mission', 'analogy', 'mistake', 'interview', 'try']);
    const m = b[0] as Extract<(typeof b)[number], { t: 'callout' }>;
    expect(m.label).toBe('Mission');
    expect(m.c).toEqual([{ t: 'text', v: 'Read any package.json.' }]);
    const c = b[2] as Extract<(typeof b)[number], { t: 'callout' }>;
    expect(c.c).toEqual([{ t: 'text', v: 'forgetting ' }, { t: 'code', v: 'await' }, { t: 'text', v: '.' }]);
  });
  it('accepts a colon outside the bold label and is case-insensitive', () => {
    const b = parseMarkdown('> **mission**: do it');
    expect(b[0]).toMatchObject({ t: 'callout', kind: 'mission', label: 'Mission' });
  });
  it('ordinary blockquotes and unknown labels stay quotes', () => {
    const b = parseMarkdown('> just a quote\n\n> **Note:** not a known label');
    expect(b.map((x) => x.t)).toEqual(['quote', 'quote']);
  });
  it('still never interprets raw HTML inside callouts or markers', () => {
    const b = parseMarkdown('> **Mission:** <script>alert(1)</script>');
    expect(b[0]).toMatchObject({ t: 'callout' });
    expect(JSON.stringify(b)).toContain('<script>alert(1)</script>');
  });
});
