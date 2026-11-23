import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runOneFile } from './commands.ts';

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

test('the command still starts with npx playwright test', () => {
  assert.equal(parse(runOneFile).head, 'npx playwright test', 'Start with "npx playwright test". You wrote: ' + runOneFile);
});

test('exactly one file is named, and it is the login file', () => {
  const p = parse(runOneFile);
  assert.equal(p.files.length, 1, 'Name exactly one file after the word test. You named ' + p.files.length + '.');
  assert.match(p.files[0], /(^|\/)login\.spec\.(js|ts)$/, 'The file should be login.spec.js (or .ts). You wrote "' + p.files[0] + '".');
});
