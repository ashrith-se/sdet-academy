import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeStatus, reason } from './status.js';

const families = [
  [100, 'informational', 'nobody'], [200, 'success', 'nobody'], [204, 'success', 'nobody'], [301, 'redirect', 'nobody'],
  [404, 'client error', 'client'], [418, 'client error', 'client'], [500, 'server error', 'server'], [503, 'server error', 'server'],
  [99, 'unknown', 'nobody'], [600, 'unknown', 'nobody'],
];
for (const [code, family, fault] of families) {
  test(`${code} is ${family} (fault: ${fault})`, () => {
    assert.deepEqual(describeStatus(code), { family, fault }, `describeStatus(${code}) should be { family: '${family}', fault: '${fault}' }. 4xx means the CLIENT sent something wrong, 5xx means the SERVER failed.`);
  });
}
const phrases = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable' };
test('reason phrases are correct', () => {
  for (const [code, text] of Object.entries(phrases)) {
    assert.equal(reason(Number(code)), text, `reason(${code}) should be "${text}".`);
  }
});
test('unknown codes get "Unknown"', () => {
  assert.equal(reason(799), 'Unknown', 'Codes that are not in the table must give "Unknown".');
});
