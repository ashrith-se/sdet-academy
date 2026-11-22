import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labels, tally } from './tally.ts';
test('labels cover every status', () => {
  assert.deepEqual(labels, { pass: 'P', fail: 'F', skip: 'S' }, 'labels should have pass, fail AND skip ("S").');
});
test('tally counts each status', () => {
  assert.deepEqual(tally(['pass', 'fail', 'pass', 'skip', 'pass']), { pass: 3, fail: 1, skip: 1 }, 'Expected 3 pass, 1 fail, 1 skip.');
});
test('tally includes zero counts', () => {
  assert.deepEqual(tally([]), { pass: 0, fail: 0, skip: 0 }, 'Every status must appear, even with 0.');
  assert.deepEqual(tally(['fail']), { pass: 0, fail: 1, skip: 0 }, 'Missing statuses stay at 0.');
});
