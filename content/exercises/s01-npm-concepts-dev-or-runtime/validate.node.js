import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './where.js';

test('test tools are dev dependencies', () => {
  assert.equal(m.whereToList, 'devDependencies', `You wrote "${m.whereToList}". Real users never run your tests, so a test tool is only needed while developing: devDependencies.`);
});
