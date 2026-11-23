import { test } from 'node:test';
import assert from 'node:assert/strict';
import { command } from './broken-command.js';

function parse(command) {
  const tokens = String(command).trim().split(/\s+/);
  const opts = {};
  const rest = [];
  for (let i = 3; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.startsWith('--') && t.includes('=')) opts[t.slice(0, t.indexOf('='))] = t.slice(t.indexOf('=') + 1);
    else if (t.startsWith('-')) {
      const next = tokens[i + 1];
      if (['--project', '--grep', '-g', '--grep-invert', '-G', '--workers', '-j', '--retries', '--browser', '--reporter', '--trace', '--timeout'].includes(t) && next && !next.startsWith('-')) { opts[t] = next; i++; }
      else opts[t] = true;
    } else rest.push(t);
  }
  return { head: tokens.slice(0, 3).join(' '), opts, files: rest, tokens };
}

test('the unknown option is gone', () => {
  assert.ok(!command.includes('--headless'), 'There is no --headless option. Headless is the default, so remove the word.');
});

test('it is not headed, because the goal is no visible browser', () => {
  assert.ok(!command.includes('--headed'), '--headed would open a visible browser. The goal is the normal, headless run.');
});

test('it still runs only the login file', () => {
  const p = parse(command);
  assert.equal(p.head, 'npx playwright test', 'Keep "npx playwright test" at the start.');
  assert.equal(p.files.length, 1, 'Keep one file name at the end.');
  assert.match(p.files[0], /(^|\/)login\.spec\.(js|ts)$/, 'The file should be login.spec.js (or .ts).');
});
