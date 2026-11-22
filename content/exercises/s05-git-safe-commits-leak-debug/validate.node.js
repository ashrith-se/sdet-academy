import { test } from 'node:test';
import assert from 'node:assert/strict';
import { steps } from './leak.js';

const MENU = ['rotate-secret', 'untrack-file', 'ignore-file', 'commit-fix', 'push-fix', 'tell-team', 'force-push-rewrite', 'delete-repo'];
const at = (id) => steps.indexOf(id);

test('only known steps, no duplicates', () => {
  assert.ok(Array.isArray(steps) && steps.every((s) => MENU.includes(s)), `Use only ids from the menu: ${MENU.join(', ')}.`);
  assert.equal(new Set(steps).size, steps.length, 'Use each step at most once.');
});
test('the secret is rotated first', () => {
  assert.equal(steps[0], 'rotate-secret', 'The first step must be rotate-secret: the token was pushed, so assume someone has it. History still contains it even after the file is removed.');
});
test('the file is untracked AND ignored before the fix is committed', () => {
  assert.ok(at('untrack-file') !== -1 && at('ignore-file') !== -1, 'You need both untrack-file and ignore-file.');
  assert.ok(at('commit-fix') > at('untrack-file') && at('commit-fix') > at('ignore-file'), 'Untrack and ignore BEFORE commit-fix, so the commit contains both.');
});
test('the fix is committed, then pushed', () => {
  assert.ok(at('commit-fix') !== -1 && at('push-fix') > at('commit-fix'), 'Commit first, then push-fix.');
});
test('the team is told', () => {
  assert.ok(at('tell-team') !== -1, 'Add tell-team: a leak is a team and security matter, not a private fix.');
});
test('dangerous shortcuts are not used', () => {
  assert.ok(!steps.includes('delete-repo'), 'Never delete the repository to hide a leak.');
  assert.ok(!steps.includes('force-push-rewrite'), 'Do not rewrite shared history on your own; rotating the secret already protects you. If rewriting is wanted, the team decides.');
});
