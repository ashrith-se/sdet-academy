import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseResponse } from './response.js';

test('status line, headers and JSON body', () => {
  const raw = 'HTTP/1.1 404 Not Found\nContent-Type: application/json\nCache-Control: no-store\n\n{"error":"Not found"}';
  assert.deepEqual(parseResponse(raw), {
    version: 'HTTP/1.1', status: 404, reason: 'Not Found',
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: '{"error":"Not found"}', json: { error: 'Not found' },
  }, 'Check the status line (status must be a NUMBER), lowercase header names and the parsed JSON.');
});
test('multi-word reasons and CRLF line endings', () => {
  const raw = 'HTTP/1.1 500 Internal Server Error\r\nContent-Type: text/plain\r\n\r\nboom';
  const r = parseResponse(raw);
  assert.equal(r.reason, 'Internal Server Error', 'The reason phrase can have several words: join them back together.');
  assert.equal(r.body, 'boom', 'With \\r\\n line endings the body is still the text after the blank line.');
  assert.equal(r.json, null, 'text/plain is not JSON, so json must be null.');
});
test('a response with no body', () => {
  const r = parseResponse('HTTP/1.1 204 No Content\nCache-Control: no-store\n\n');
  assert.equal(r.status, 204, 'status should be 204.');
  assert.equal(r.body, '', 'No body gives an empty string.');
  assert.equal(r.json, null, 'No body means json is null (do not call JSON.parse on an empty string).');
});
test('header values may contain colons', () => {
  const r = parseResponse('HTTP/1.1 200 OK\nDate: Mon, 01 Jan 2024 10:30:00 GMT\nContent-Type: application/json; charset=utf-8\n\n[1,2]');
  assert.equal(r.headers.date, 'Mon, 01 Jan 2024 10:30:00 GMT', 'Split each header line at the FIRST colon only; the time contains more colons.');
  assert.deepEqual(r.json, [1, 2], 'A content type that contains "json" (even with ; charset=utf-8) means the body is JSON.');
});
