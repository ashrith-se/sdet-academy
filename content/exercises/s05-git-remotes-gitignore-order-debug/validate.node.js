import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patterns } from './ignore2.js';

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

for (const f of ['app.log', 'logs/x.log', 'dist/a.js', 'sub/.DS_Store']) {
  test(`${f} is ignored`, () => {
    assert.equal(isIgnored(f, patterns), true, `${f} should be ignored.`);
  });
}
test('important.log is NOT ignored', () => {
  assert.equal(isIgnored('important.log', patterns), false, 'The "!important.log" exception must come AFTER "*.log": the last matching pattern wins.');
});
test('src/dist/helper.js is NOT ignored', () => {
  assert.equal(isIgnored('src/dist/helper.js', patterns), false, '"dist/" matches a dist folder at any depth. Anchor it to the repository root with a leading slash: /dist/.');
});
test('src/app.js is NOT ignored', () => {
  assert.equal(isIgnored('src/app.js', patterns), false, 'Ordinary source files stay tracked.');
});
