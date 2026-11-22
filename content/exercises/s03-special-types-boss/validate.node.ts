import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseConfig } from './config.ts';
test('a full config is returned', () => {
  assert.deepEqual(parseConfig('{"baseUrl":"http://x.test","retries":3}'), { baseUrl: 'http://x.test', retries: 3 }, 'Both fields present: return them as given.');
});
test('retries defaults to 1', () => {
  assert.deepEqual(parseConfig('{"baseUrl":"http://x.test"}'), { baseUrl: 'http://x.test', retries: 1 }, 'Missing retries should default to 1.');
});
test('retries of 0 is allowed', () => {
  assert.equal(parseConfig('{"baseUrl":"http://x.test","retries":0}').retries, 0, '0 is a valid retry count (do not treat it as missing).');
});
test('bad input throws', () => {
  for (const bad of ['not json', 'null', '42', '[]', '{}', '{"baseUrl":""}', '{"baseUrl":5}', '{"baseUrl":"u","retries":"2"}', '{"baseUrl":"u","retries":-1}', '{"baseUrl":"u","retries":1.5}']) {
    assert.throws(() => parseConfig(bad), Error, `Input ${bad} is invalid and must throw an Error.`);
  }
});
