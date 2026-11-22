import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isLoopback } from './loopback.js';

test('the usual loopback names are accepted', () => {
  assert.equal(isLoopback('localhost'), true, 'localhost is loopback.');
  assert.equal(isLoopback('127.0.0.1'), true, '127.0.0.1 is THE loopback address.');
  assert.equal(isLoopback('::1'), true, '::1 is the IPv6 loopback address. It must be accepted.');
});
test('the whole 127.x.x.x block is loopback', () => {
  assert.equal(isLoopback('127.5.5.5'), true, 'Every address starting with 127. is loopback.');
});
test('addresses that merely contain 127 are not loopback', () => {
  assert.equal(isLoopback('192.127.0.1'), false, '127 in the middle does not make it loopback. The address must START with 127.');
  assert.equal(isLoopback('127.0.0.1.evil.test'), false, 'Hostnames that begin with 127.0.0.1 are not loopback addresses.');
});
test('listening on every interface is not loopback', () => {
  assert.equal(isLoopback('0.0.0.0'), false, '0.0.0.0 means all network cards, reachable from other machines. Not loopback.');
  assert.equal(isLoopback('192.168.1.20'), false, 'A LAN address is reachable by neighbours.');
});
test('numbers above 255 are not valid addresses', () => {
  assert.equal(isLoopback('127.0.0.999'), false, 'Each part of an IPv4 address is at most 255.');
});
