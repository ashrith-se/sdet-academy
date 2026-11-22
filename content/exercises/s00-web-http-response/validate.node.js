import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseResponse } from './response.js';

const RAW = 'HTTP/1.1 404 Not Found\nContent-Type: application/json; charset=utf-8\nCache-Control: no-store\n\n{"error":"Not found"}';
test('status line parts', () => {
  const r = parseResponse(RAW);
  assert.equal(r.version, 'HTTP/1.1', 'The first word is the protocol version.');
  assert.equal(r.status, 404, 'status is the three-digit code, as a NUMBER.');
  assert.equal(r.statusText, 'Not Found', 'The reason phrase may contain spaces: keep all of it.');
});
test('headers are lowercase names with trimmed values', () => {
  assert.deepEqual(parseResponse(RAW).headers, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, 'Header names are case-insensitive, so lowercase them. Split at the first colon.');
});
test('body is everything after the first blank line', () => {
  assert.equal(parseResponse(RAW).body, '{"error":"Not found"}', 'The empty line ends the headers.');
  assert.equal(parseResponse('HTTP/1.1 200 OK\nA: 1\n\nline1\n\nline3').body, 'line1\n\nline3', 'Only the FIRST blank line separates; later blank lines belong to the body.');
});
test('real HTTP uses CRLF line endings', () => {
  const r = parseResponse('HTTP/1.1 301 Moved Permanently\r\nLocation: http://x.test/a\r\n\r\n');
  assert.equal(r.status, 301, 'Handle \\r\\n.');
  assert.equal(r.headers.location, 'http://x.test/a', 'The value contains colons; split at the first one only.');
  assert.equal(r.body, '', 'No body.');
});
test('repeated headers are joined and empty reason phrases allowed', () => {
  const r = parseResponse('HTTP/1.1 204\nSet-Cookie: a=1\nSet-Cookie: b=2\n\n');
  assert.equal(r.headers['set-cookie'], 'a=1, b=2', 'Join repeated headers with ", ".');
  assert.equal(r.statusText, '', 'No reason phrase: empty string.');
  assert.equal(r.status, 204, 'Still a number.');
});
test('garbage is rejected', () => {
  assert.throws(() => parseResponse('hello world'), Error, 'The first line is not an HTTP status line.');
});
