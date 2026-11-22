import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './session.js';

import path from 'node:path';
test('the steps are a list of text items', () => {
  assert.ok(Array.isArray(m.steps) && m.steps.every((s) => typeof s === 'string'), 'steps must be a list of text items such as [\'..\', \'data\'].');
});
test('walking the steps from /home/sam/app/src ends in /home/sam/data/reports', () => {
  let here = '/home/sam/app/src';
  for (const step of m.steps) here = path.posix.resolve(here, step);
  assert.equal(here, '/home/sam/data/reports', `Your steps end in ${here}. Remember .. goes up one folder. From src you need to go up twice to reach /home/sam before entering data.`);
});
