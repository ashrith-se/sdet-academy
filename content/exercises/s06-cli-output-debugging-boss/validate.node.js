import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exitWhenAllPass, exitWhenOneFails, exitWhenNoTestsFound, debugLogin, openReport } from './toolbox.js';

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

test('exit codes', () => {
  assert.equal(exitWhenAllPass, 0, 'When every test passes the exit code is 0.');
  assert.equal(exitWhenOneFails, 1, 'When a test fails the exit code is 1.');
  assert.equal(exitWhenNoTestsFound, 1, '"No tests found" counts as a failed run: the exit code is 1.');
});

test('debugLogin runs only the login file with --debug', () => {
  const p = parse(debugLogin);
  assert.equal(p.head, 'npx playwright test', 'Start with npx playwright test.');
  assert.equal(p.files.length, 1, 'Name one file.');
  assert.match(p.files[0], /(^|\/)login\.spec\.(js|ts)$/, 'The file should be login.spec.js (or .ts).');
  assert.ok(p.opts['--debug'], 'Add --debug to open the Inspector.');
});

test('openReport is show-report', () => {
  assert.deepEqual(openReport.trim().split(/\s+/), ['npx', 'playwright', 'show-report'], 'The command is: npx playwright show-report');
});
