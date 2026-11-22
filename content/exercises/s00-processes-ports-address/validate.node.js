import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAddress } from './address.js';

test('IPv4 address with port', () => {
  assert.deepEqual(parseAddress('127.0.0.1:4320'), { host: '127.0.0.1', port: 4320 }, 'Host is before the colon; the port must be a NUMBER, not the string "4320".');
});
test('localhost name and wildcard host', () => {
  assert.deepEqual(parseAddress('localhost:5173'), { host: 'localhost', port: 5173 }, 'Names work the same way.');
  assert.deepEqual(parseAddress('*:22'), { host: '*', port: 22 }, '* means "any address".');
});
test('IPv6 loopback in brackets', () => {
  assert.deepEqual(parseAddress('[::1]:4320'), { host: '::1', port: 4320 }, 'IPv6 hosts contain colons themselves, so split at the LAST colon and remove the [ ] brackets.');
});
test('missing port is an error', () => {
  assert.throws(() => parseAddress('localhost'), Error, 'An address without a colon has no port. Throw an Error.');
});
