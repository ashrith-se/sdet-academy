import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './steps.js';

test('npm reads first, downloads second, writes last', () => {
  assert.deepEqual(m.steps, [
    'read package.json and the lock file',
    'download the packages from the registry',
    'write the packages into node_modules',
  ], `Your order is ${JSON.stringify(m.steps)}. npm must know what is needed (read) before it downloads, and it writes the files last.`);
});
