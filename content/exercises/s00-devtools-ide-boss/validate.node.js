import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './report.js';

test('the failing request has status 404', () => {
  assert.equal(m.report.status, 404, `You wrote ${m.report.status}. Look for the red row: its status is 404.`);
});
test('the evidence came from the Network tab', () => {
  assert.equal(m.report.tab, 'Network', 'Requests and statuses are in the Network tab.');
});
test('the failed path is /api/products/99', () => {
  assert.equal(m.report.failedPath, '/api/products/99', `You wrote "${m.report.failedPath}". Use the path from the red row exactly.`);
});
