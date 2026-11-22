import { describe, expect, it } from 'vitest';
import { parseInline, parseMarkdown, sanitizeHref } from '../../src/web/markdown.js';

describe('markdown', () => {
  it('parses headings, lists, code, tables', () => {
    const b = parseMarkdown('# Title\n\n- a\n- b\n\n1. x\n2. y\n\n```js\nconst a = 1;\n```\n\n| h1 | h2 |\n|----|----|\n| c1 | `c2` |\n');
    expect(b.map((x) => x.t)).toEqual(['heading', 'list', 'list', 'code', 'table']);
    expect(b[1]).toMatchObject({ t: 'list', ordered: false });
    expect(b[2]).toMatchObject({ t: 'list', ordered: true });
    expect(b[3]).toEqual({ t: 'code', lang: 'js', v: 'const a = 1;' });
    const t = b[4] as Extract<(typeof b)[number], { t: 'table' }>;
    expect(t.head).toHaveLength(2);
    expect(t.rows[0]![1]).toEqual([{ t: 'code', v: 'c2' }]);
  });

  it('parses inline code, bold and italics', () => {
    expect(parseInline('a **b** `c` *d*')).toEqual([
      { t: 'text', v: 'a ' },
      { t: 'strong', c: [{ t: 'text', v: 'b' }] },
      { t: 'text', v: ' ' },
      { t: 'code', v: 'c' },
      { t: 'text', v: ' ' },
      { t: 'em', c: [{ t: 'text', v: 'd' }] },
    ]);
  });

  it('keeps raw HTML as literal text (never an element node)', () => {
    const b = parseMarkdown('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
    expect(b).toEqual([
      { t: 'para', c: [{ t: 'text', v: '<script>alert(1)</script>' }] },
      { t: 'para', c: [{ t: 'text', v: '<img src=x onerror=alert(1)>' }] },
    ]);
  });

  it('keeps HTML inside code blocks and inline code literal', () => {
    const b = parseMarkdown('```\n<b onclick=x>\n```\n\n`<script>`');
    expect(b[0]).toMatchObject({ t: 'code', v: '<b onclick=x>' });
    expect(b[1]).toMatchObject({ t: 'para', c: [{ t: 'code', v: '<script>' }] });
  });

  it('drops dangerous link schemes', () => {
    for (const bad of [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      ' javascript:alert(1)',
      'java\tscript:alert(1)',
      'data:text/html,x',
      'vbscript:x',
      '//evil.test',
    ]) {
      expect(sanitizeHref(bad), bad).toBeNull();
    }
    expect(parseInline('[click](javascript:alert(1))')).toEqual([{ t: 'text', v: 'click' }]);
  });

  it('allows safe links', () => {
    expect(sanitizeHref('https://example.test/a')).toBe('https://example.test/a');
    expect(sanitizeHref('/lesson/x')).toBe('/lesson/x');
    expect(sanitizeHref('#top')).toBe('#top');
    expect(parseInline('[a](https://x.test)')).toEqual([{ t: 'link', href: 'https://x.test', c: [{ t: 'text', v: 'a' }] }]);
  });

  it('handles unterminated fences and empty input', () => {
    expect(parseMarkdown('')).toEqual([]);
    expect(parseMarkdown('```js\nabc')).toEqual([{ t: 'code', lang: 'js', v: 'abc' }]);
  });
});
