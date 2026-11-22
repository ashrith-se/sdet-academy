import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveHost } from './dns.js';

const TABLE = { 'shop.example.test': '10.0.0.5', 'api.example.test': '10.0.0.6' };
test('names are looked up in the table', () => {
  assert.equal(resolveHost('shop.example.test', TABLE), '10.0.0.5', 'The table holds the answer for this name.');
});
test('capitals and a trailing dot do not matter', () => {
  assert.equal(resolveHost('Shop.Example.Test.', TABLE), '10.0.0.5', 'Host names are case-insensitive and a final dot is allowed.');
});
test('localhost needs no table', () => {
  assert.equal(resolveHost('localhost', {}), '127.0.0.1', 'localhost always means this computer: 127.0.0.1.');
});
test('an IP address is already resolved', () => {
  assert.equal(resolveHost('192.168.1.7', {}), '192.168.1.7', 'No lookup needed for an IPv4 address.');
});
test('unknown names fail with ENOTFOUND', () => {
  assert.throws(() => resolveHost('nope.example.test', TABLE), /^Error: ENOTFOUND|ENOTFOUND/, 'A missing name should throw an Error whose message includes ENOTFOUND.');
  assert.throws(() => resolveHost('toString', TABLE), /ENOTFOUND/, 'Inherited object properties are not DNS records. Use Object.hasOwn.');
});
