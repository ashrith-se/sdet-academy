import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './ranges.js';

test('fixes only means a tilde range', () => {
  assert.ok(['~1.4.0', '1.4.x'].includes(m.rules.fixesOnly), `You wrote "${m.rules.fixesOnly}". For bug fixes only on 1.4, use ~1.4.0 (the tilde allows 1.4.x but not 1.5.0).`);
});
test('exact means no symbol at all', () => {
  assert.equal(m.rules.exact, '3.2.1', `You wrote "${m.rules.exact}". An exact version has no ^ and no ~. Write 3.2.1.`);
});
