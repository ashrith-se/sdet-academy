import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './prompt.js';

test('a terminal opened from the project starts in the project folder', () => {
  assert.equal(m.pwdPrints, '/home/mina/shop', `You wrote "${m.pwdPrints}". The terminal opened from the project folder, so pwd prints that exact folder: /home/mina/shop.`);
});
