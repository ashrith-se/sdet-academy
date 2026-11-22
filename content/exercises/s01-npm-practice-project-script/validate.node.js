import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './scripts.js';

test('npm run greet starts node greet.js', () => {
  assert.equal(m.scripts.greet, 'node greet.js', `The greet script says "${m.scripts.greet}". It should be the command you type to run the file: node greet.js`);
});
