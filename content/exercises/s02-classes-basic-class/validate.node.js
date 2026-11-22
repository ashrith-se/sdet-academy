import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TestResult } from './test-result.js';

test('the constructor stores name and a default status', () => {
  const r = new TestResult('login');
  assert.equal(r.name, 'login', 'name should be stored on the instance.');
  assert.equal(r.status, 'pending', 'The default status is "pending".');
  assert.equal(new TestResult('x', 'pass').status, 'pass', 'An explicit status should be kept.');
});
test('pass and fail change the status and can be chained', () => {
  const r = new TestResult('cart');
  assert.equal(r.pass(), r, 'pass() should return `this` so calls can be chained.');
  assert.equal(r.status, 'pass', 'pass() sets status "pass".');
  assert.equal(r.fail('timeout'), r, 'fail() should return `this`.');
  assert.equal(r.status, 'fail', 'fail() sets status "fail".');
});
test('summary is a getter that includes the reason when there is one', () => {
  assert.equal(new TestResult('a').summary, 'a: pending', 'summary is read like a property (no parentheses): "a: pending".');
  assert.equal(new TestResult('a').fail('timeout').summary, 'a: fail (timeout)', 'After fail("timeout") the summary should be "a: fail (timeout)".');
});
test('the reason is private', () => {
  const r = new TestResult('a').fail('secret');
  assert.equal(r.reason, undefined, 'Keep the reason in a private #field, not a public property.');
  assert.deepEqual(Object.keys(r).sort(), ['name', 'status'], 'Only name and status should be public properties.');
});
test('static pending creates a pending instance', () => {
  const r = TestResult.pending('p');
  assert.ok(r instanceof TestResult, 'TestResult.pending should return a TestResult instance.');
  assert.equal(r.status, 'pending', 'It should be pending.');
});
