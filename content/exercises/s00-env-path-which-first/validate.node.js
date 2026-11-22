import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './first.js';

test('the first folder that has node wins', () => {
  assert.equal(m.winner, '/usr/bin', `You chose "${m.winner}". The shell reads PATH from LEFT to RIGHT and runs the first match. /home/mina/bin has no node, so the first match is /usr/bin.`);
});
