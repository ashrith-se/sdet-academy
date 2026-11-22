import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './levels.js';

const rubric = {
  s1: ['unit', 'A pure function with no I/O is the classic unit test.'],
  s2: ['component', 'One UI component with a FAKE neighbour (the fake API) is a component test.'],
  s3: ['integration', 'The service and a REAL database working together: integration.'],
  s4: ['system', 'The whole running app used over HTTP, with no browser: a system-level (API) test.'],
  s5: ['e2e', 'A full user journey in a real browser: end to end.'],
  s6: ['unit', 'One function, one input, one output: unit.'],
};
for (const [id, [want, why]] of Object.entries(rubric)) {
  test('scenario ' + id + ' belongs at the ' + want + ' level', () => {
    assert.equal(answers[id], want, 'Scenario ' + id + ' should be "' + want + '". ' + why);
  });
}
