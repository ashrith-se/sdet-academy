import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './review.js';

test('the well-known test tool stays', () => {
  assert.equal(m.decisions['@playwright/test'], 'keep', 'A widely used tool that all tests need is a good dependency.');
});
test('a trivial helper is removed', () => {
  assert.equal(m.decisions['left-pad'], 'remove', `You chose "${m.decisions['left-pad']}". Fewer dependencies means fewer things to break or attack. A one-line helper is better written yourself.`);
});
test('an unknown package is reviewed before anyone installs it', () => {
  assert.equal(m.decisions['super-fast-utils-9000'], 'ask-first', `You chose "${m.decisions['super-fast-utils-9000']}". Nobody knows this package, so ask a person to review it before it goes onto a organization device.`);
});
