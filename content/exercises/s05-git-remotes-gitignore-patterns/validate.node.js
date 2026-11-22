import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patterns } from './ignore.js';

function globToRegex(g) {
  let r = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') r += '[^/]*';
    else if (c === '?') r += '[^/]';
    else r += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${r}$`);
}
function compile(line) {
  let p = line.replace(/\s+$/, '');
  if (!p || p.startsWith('#')) return null;
  let neg = false;
  if (p.startsWith('!')) { neg = true; p = p.slice(1); }
  let dirOnly = false;
  if (p.endsWith('/')) { dirOnly = true; p = p.slice(0, -1); }
  const anchored = p.includes('/');
  if (p.startsWith('/')) p = p.slice(1);
  return { neg, dirOnly, anchored, re: globToRegex(p) };
}
function isIgnored(path, list) {
  const rules = list.map(compile).filter(Boolean);
  const segs = path.split('/');
  for (let i = 1; i <= segs.length; i++) {
    const cand = segs.slice(0, i).join('/');
    const isDir = i < segs.length;
    let ignored = false;
    for (const r of rules) {
      if (r.dirOnly && !isDir) continue;
      const target = r.anchored ? cand : cand.split('/').pop();
      if (r.re.test(target)) ignored = !r.neg;
    }
    if (ignored) return true;
  }
  return false;
}

test('patterns is a list of strings', () => {
  assert.ok(Array.isArray(patterns) && patterns.every((p) => typeof p === 'string'), 'export const patterns = [ "...", "..." ] (an array of strings).');
});
const ignored = ['node_modules/pkg/index.js', 'debug.log', 'logs/today.log', '.env', 'dist/bundle.js', 'playwright-report/index.html', 'test-results/run1/trace.zip', 'auth/state.json'];
const tracked = ['src/app.js', 'src/app.test.js', '.env.example', 'README.md', 'docs/auth/notes.md'];
for (const f of ignored) {
  test(`${f} is ignored`, () => {
    assert.equal(isIgnored(f, patterns), true, `${f} should be ignored (it is a dependency, build output, log, report or secret). Which pattern would catch it?`);
  });
}
for (const f of tracked) {
  test(`${f} stays tracked`, () => {
    assert.equal(isIgnored(f, patterns), false, `${f} must NOT be ignored. A pattern is too greedy: remember that a pattern without a slash matches at any depth and "!" can re-include.`);
  });
}
