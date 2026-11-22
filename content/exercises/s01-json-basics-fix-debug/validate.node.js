import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './broken.js';

test('the text is valid JSON', () => {
  let data;
  try {
    data = JSON.parse(m.text);
  } catch (error) {
    assert.fail('JSON.parse says: ' + error.message + '. JSON does not allow a comma after the last item.');
  }
  assert.deepEqual(data, { name: 'Mina', age: 30 }, 'Keep the data the same: name Mina and age 30.');
});
