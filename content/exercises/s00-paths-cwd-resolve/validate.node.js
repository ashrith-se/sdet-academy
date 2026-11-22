import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './resolve.js';

test('../data/a.json from /home/sam/app lands in /home/sam/data', () => {
  assert.equal(m.landsAt, '/home/sam/data/a.json', `You wrote "${m.landsAt}". Remember: .. goes UP one folder first (from /home/sam/app to /home/sam), and only then do you enter data.`);
});
