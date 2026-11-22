import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shout } from './maybe.ts';
test('shout returns the first match in upper case', () => {
  assert.equal(shout(['ada', 'grace', 'alan'], 'g'), 'GRACE', 'The first name starting with "g" is "grace", returned as "GRACE".');
});
test('shout returns (none) when nothing matches', () => {
  assert.equal(shout(['ada'], 'z'), '(none)', 'No match: return the text "(none)" instead of crashing.');
});
