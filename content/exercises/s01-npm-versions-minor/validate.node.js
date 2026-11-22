import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './semver.js';

test('the minor number of 2.4.1 is 4', () => {
  assert.equal(m.minor, 4, `You wrote ${m.minor}. In major.minor.patch the minor number is the middle one: 4.`);
});
