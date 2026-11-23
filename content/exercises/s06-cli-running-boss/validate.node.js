import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runFolder, runByTitle, runFirefoxVisible, listOnly } from './cheat-sheet.js';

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

test('runFolder names the cart folder', () => {
  const p = parse(runFolder);
  assert.equal(p.head, 'npx playwright test');
  assert.deepEqual(p.files.map((f) => f.replace(/\/$/, '')), ['tests/cart'], 'Add the folder tests/cart at the end. You wrote: ' + runFolder);
});

test('runByTitle filters with -g or --grep', () => {
  const p = parse(runByTitle);
  assert.equal(p.head, 'npx playwright test');
  const value = p.opts['-g'] ?? p.opts['--grep'];
  assert.equal(value, 'checkout', 'Use -g checkout (or --grep checkout). You wrote: ' + runByTitle);
});

test('runFirefoxVisible picks the firefox project and shows the window', () => {
  const p = parse(runFirefoxVisible);
  assert.equal(p.head, 'npx playwright test');
  assert.equal(p.opts['--project'], 'firefox', 'Use --project=firefox. You wrote: ' + runFirefoxVisible);
  assert.equal(p.opts['--headed'], true, 'Add --headed so the browser window is visible.');
});

test('listOnly uses --list', () => {
  const p = parse(listOnly);
  assert.equal(p.head, 'npx playwright test');
  assert.equal(p.opts['--list'], true, 'Add --list. It collects the tests and shows them, but does not run them.');
});
