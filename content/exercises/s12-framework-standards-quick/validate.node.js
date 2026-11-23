import { test } from 'node:test';
import assert from 'node:assert/strict';
import { folderFor } from './layout.js';

const expected = {
  'page object': 'pages',
  'test file': 'tests',
  'test data file': 'data',
  'environment settings': 'config',
  'helper function': 'utils',
  'custom fixture': 'fixtures',
};

test('every kind of file has the right folder', () => {
  for (const [kind, folder] of Object.entries(expected)) {
    assert.equal(folderFor(kind), folder, `A "${kind}" belongs in the "${folder}" folder. Check the lesson folder plan.`);
  }
});

test('an unknown kind of file is refused', () => {
  assert.throws(() => folderFor('mystery'), /Unknown kind of file/, 'folderFor should throw for a kind it does not know.');
});
