import { test } from 'node:test';
import assert from 'node:assert/strict';
import { order } from './triage.ts';

test('the list has each failure exactly once', () => {
  assert.deepEqual([...order].sort(), ['A', 'B', 'C', 'D'], 'Write A, B, C and D once each. You wrote: ' + JSON.stringify(order));
});
test('the order follows the rules', () => {
  assert.deepEqual(order, ['A', 'D', 'B', 'C'], 'A is every time on checkout (rule 1). D is every time on another page (rule 2). B is flaky (rule 3). C is a one-time environment problem (rule 4). You wrote: ' + JSON.stringify(order));
});
