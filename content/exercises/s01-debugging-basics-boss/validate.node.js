import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './profile.js';

test('userName returns Mina', () => {
  assert.equal(m.userName(), 'Mina', 'userName() should return Mina. A TypeError "reading name of undefined" means the part before .name is missing. Check the spelling of the key.');
});
