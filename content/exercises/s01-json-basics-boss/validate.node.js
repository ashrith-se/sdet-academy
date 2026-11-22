import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './profile.js';

test('the text is valid JSON', () => {
  try {
    JSON.parse(m.text);
  } catch (error) {
    assert.fail('JSON.parse says: ' + error.message + '. Check: double quotes around keys and text, no comma after the last item.');
  }
});
test('the data describes Sam', () => {
  assert.deepEqual(JSON.parse(m.text), { name: 'Sam', tags: ['qa', 'js'], active: true }, 'Expected name "Sam", tags ["qa","js"] and active true (a real boolean, not the text "true").');
});
