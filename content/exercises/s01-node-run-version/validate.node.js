import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './version.js';

test('the major number of v24.22.1 is 24', () => {
  assert.equal(m.major, 24, `You wrote ${m.major}. In v24.22.1 the first number after the v is the major version: 24.`);
});
