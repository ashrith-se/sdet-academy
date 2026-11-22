import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeTestCase, hasTag, runSteps } from './testcase.ts';
test('makeTestCase builds the record', () => {
  assert.deepEqual(makeTestCase('T1', 'Login', ['open', 'type']), { id: 'T1', title: 'Login', steps: ['open', 'type'] }, 'Without tags the object has only id, title and steps (no tags key at all).');
  assert.deepEqual(makeTestCase('T2', 'Cart', ['add'], ['smoke']), { id: 'T2', title: 'Cart', steps: ['add'], tags: ['smoke'] }, 'With tags, include them.');
});
test('hasTag finds tags and handles missing ones', () => {
  assert.equal(hasTag(makeTestCase('T2', 'Cart', ['add'], ['smoke', 'ui']), 'ui'), true, 'The case is tagged "ui".');
  assert.equal(hasTag(makeTestCase('T2', 'Cart', ['add'], ['smoke']), 'api'), false, 'The case is not tagged "api".');
  assert.strictEqual(hasTag(makeTestCase('T3', 'No tags', []), 'smoke'), false, 'A case with no tags has no tag: return false, not undefined.');
});
test('runSteps maps every step in order', () => {
  const tc = makeTestCase('T1', 'Login', ['open', 'type', 'click']);
  assert.deepEqual(runSteps(tc, (s, i) => `${i + 1}:${s}`), ['1:open', '2:type', '3:click'], 'Call the runner with (step, index) for each step and collect the results.');
  assert.deepEqual(runSteps(makeTestCase('E', 'Empty', []), (s) => s), [], 'No steps, no results.');
});
