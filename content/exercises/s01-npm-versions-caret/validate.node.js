import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './caret.js';

test('^1.2.3 never allows a new major version', () => {
  assert.equal(m.allowsTwoZero, false, 'The caret keeps the major number fixed. Going from 1.x.x to 2.0.0 changes the major number, so it is NOT allowed.');
});
