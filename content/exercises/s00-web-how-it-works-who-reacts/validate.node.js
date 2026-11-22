import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './languages.js';

test('JavaScript adds the behaviour', () => {
  assert.equal(m.reactsToClicks, 'JavaScript', `You wrote "${m.reactsToClicks}". HTML builds the structure and CSS the looks. Reacting to a click is behaviour, which is the job of JavaScript.`);
});
