import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ciCommand } from './ci-command.js';

const flags = {};
const list = Array.isArray(ciCommand) ? ciCommand : [];
for (let i = 0; i < list.length; i++) {
  const m = /^--([a-z-]+)=(.*)$/.exec(list[i]);
  if (m) flags[m[1]] = m[2];
  else if (/^--[a-z-]+$/.test(list[i]) && i + 1 < list.length && !list[i + 1].startsWith('--')) flags[list[i].slice(2)] = list[++i];
}

test('the command is a list that starts with npx playwright test', () => {
  assert.ok(Array.isArray(ciCommand), 'ciCommand must be a list of words in square brackets.');
  assert.deepEqual(list.slice(0, 3), ['npx', 'playwright', 'test'], 'Start with: npx playwright test');
});

test('it runs only the @smoke tests', () => {
  assert.equal(flags.grep, '@smoke', 'Add --grep=@smoke.');
});

test('it runs shard 2 of 3', () => {
  assert.equal(flags.shard, '2/3', 'Add --shard=2/3. The format is current/total.');
});

test('it uses 2 workers and 1 retry', () => {
  assert.equal(flags.workers, '2', 'Add --workers=2.');
  assert.equal(flags.retries, '1', 'Add --retries=1.');
});

test('it uses the line reporter', () => {
  assert.equal(flags.reporter, 'line', 'Add --reporter=line.');
});

test('it still uses the chromium project', () => {
  assert.equal(flags.project, 'chromium', 'Keep --project=chromium.');
});
