import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './parts.js';

const truth = new URL('http://localhost:4320/shop.html?q=mug&page=2#top');
test('scheme and host', () => {
  assert.equal(m.parts.scheme, 'http', 'The scheme comes before ://');
  assert.equal(m.parts.host, truth.hostname, 'The host is localhost.');
});
test('port is a number', () => {
  assert.equal(m.parts.port, 4320, `Your port is ${m.parts.port}. The port is the number after the colon behind the host.`);
});
test('path starts with a slash and ends at the question mark', () => {
  assert.equal(m.parts.path, truth.pathname, `Your path is "${m.parts.path}". The path runs from the first / after the port to the ?.`);
});
test('query is what comes after ? and before #', () => {
  assert.equal(m.parts.query, 'q=mug&page=2', `Your query is "${m.parts.query}". Take everything between ? and #, without those characters.`);
});
test('fragment is what comes after #', () => {
  assert.equal(m.parts.fragment, 'top', `Your fragment is "${m.parts.fragment}". It is the text after the # sign.`);
});
