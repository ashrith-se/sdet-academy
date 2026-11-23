import { test } from 'node:test';
import assert from 'node:assert/strict';
import { basicAuthHeader } from './basic-auth.js';

test('the example from the comment: tester and secret', () => {
  assert.equal(basicAuthHeader('tester', 'secret'), 'Basic dGVzdGVyOnNlY3JldA==', 'Expected "Basic dGVzdGVyOnNlY3JldA==". The part after Basic must be base64, not hex.');
});
test('another pair gives the matching text', () => {
  assert.equal(basicAuthHeader('user', 'pass'), 'Basic dXNlcjpwYXNz', 'user:pass in base64 is dXNlcjpwYXNz.');
});
test('a colon inside the password stays in the password', () => {
  assert.equal(basicAuthHeader('a', 'b:c'), 'Basic YTpiOmM=', 'Join with one colon only: a:b:c. Do not change the password.');
});
test('the text can be decoded back to the same pair', () => {
  const header = basicAuthHeader('lab-user', 'p@ss word');
  const decoded = Buffer.from(header.replace('Basic ', ''), 'base64').toString();
  assert.equal(decoded, 'lab-user:p@ss word', 'Decoding the base64 part must give back username:password.');
});
