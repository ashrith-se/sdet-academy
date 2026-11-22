import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './absolute.js';

test('a path that starts with / is absolute', () => {
  assert.equal(m.answer, 'absolute', `You wrote "${m.answer}". The path /home/sam/app/config.json begins with /, the top of the file system, so it is a full address: absolute.`);
});
