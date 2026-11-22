import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './workflow.js';

test('the session runs in the right order', () => {
  assert.deepEqual(m.steps, [
    'Open the project folder',
    'Open a terminal',
    'Open app.js',
    'Edit the code',
    'Save the file',
    'Run it in the terminal',
  ], `Your order is ${JSON.stringify(m.steps)}. You must edit before you save, and save before you run.`);
});
