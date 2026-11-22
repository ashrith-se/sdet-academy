import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractIds, parseLogLine } from './extract.js';

test('extractIds finds every number after a hash', () => {
  assert.deepEqual(extractIds('Orders #12, #345 and #6'), [12, 345, 6], 'Expected [12, 345, 6]: numbers, not strings, without the #.');
  assert.deepEqual(extractIds('no ids here, just 42'), [], 'A plain 42 without # is not an id: [].');
  assert.deepEqual(extractIds(''), [], 'Empty text: [].');
});
test('extractIds does not stop after the first match', () => {
  assert.deepEqual(extractIds('#1#2#3'), [1, 2, 3], 'Use the g flag (matchAll) to find all matches, not just the first.');
});
test('parseLogLine splits a well-formed line', () => {
  assert.deepEqual(parseLogLine('2024-05-17 10:32:01 ERROR Login failed'), { date: '2024-05-17', time: '10:32:01', level: 'ERROR', message: 'Login failed' }, 'Expected the four parts as strings.');
  assert.equal(parseLogLine('2024-05-17 10:32:01 INFO a b  c').message, 'a b  c', 'The message is the REST of the line, spaces included.');
});
test('parseLogLine returns null for other shapes', () => {
  assert.equal(parseLogLine('garbage'), null, 'A line without the right shape gives null.');
  assert.equal(parseLogLine('2024-05-17 10:32 ERROR short time'), null, 'The time needs seconds: null.');
  assert.equal(parseLogLine('2024-05-17 10:32:01 error lower case'), null, 'The level must be capital letters: null.');
});
