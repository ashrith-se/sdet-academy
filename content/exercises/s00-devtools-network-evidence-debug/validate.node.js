import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report } from './report.js';

test('the failed request is the one that explains "Please log in"', () => {
  assert.equal(report.failedRequest, 'api/cart', `You wrote "${report.failedRequest}". The favicon is only the tab icon. Look for the row whose response body says "Please log in": it is api/cart.`);
});
test('the status of that request is 401', () => {
  assert.equal(report.status, 401, `You wrote ${report.status}. Read the Status column of the api/cart row. 401 means "not allowed, log in first".`);
});
test('the missing cookie is session', () => {
  assert.equal(report.missingCookie, 'session', `You wrote "${report.missingCookie}". The cookie list has only "theme". The cookie that is missing is "session".`);
});
