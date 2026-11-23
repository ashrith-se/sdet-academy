import { test } from 'node:test';
import assert from 'node:assert/strict';
import { facts } from './junit.ts';

test('the counts on the first line', () => {
  assert.deepEqual([facts.tests, facts.failures, facts.skipped], [4, 1, 1], 'Look at the first line: tests, failures and skipped. Expected 4, 1, 1. You wrote ' + [facts.tests, facts.failures, facts.skipped].join(', ') + '.');
});
test('the failed test is the one that contains a failure', () => {
  assert.equal(facts.failedTest, 'shows the right total', 'The test with a <failure> inside is "shows the right total". You wrote "' + facts.failedTest + '".');
});
test('the slowest test has the biggest time', () => {
  assert.equal(facts.slowestTest, 'shows the right total', 'The biggest time is 9.8 seconds. You wrote "' + facts.slowestTest + '".');
});
test('the received value comes from the failure text', () => {
  assert.equal(facts.received, 30, 'The failure says Received: 30. You wrote ' + facts.received + '.');
});
