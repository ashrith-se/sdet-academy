import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UserBuilder } from './user-builder.ts';

test('a builder with no steps gives a valid user', () => {
  const user = new UserBuilder().build();
  assert.equal(user.acceptedTerms, true, 'The default user must have accepted the terms.');
  assert.equal(user.plan, 'free', 'The default plan is free.');
});

test('withoutTerms sets acceptedTerms to false', () => {
  const user = new UserBuilder().withoutTerms().build();
  assert.equal(user.acceptedTerms, false, 'withoutTerms() must set acceptedTerms to false.');
});

test('steps can be chained, and each step keeps the other fields', () => {
  const user = new UserBuilder().withPlan('pro').withoutTerms().build();
  assert.equal(user.plan, 'pro', 'The chain lost the plan. Does withoutTerms return this?');
  assert.equal(user.acceptedTerms, false, 'The chain lost the terms change.');
});

test('every builder makes a unique email', () => {
  const a = new UserBuilder().build();
  const b = new UserBuilder().build();
  assert.notEqual(a.email, b.email, 'Two builders gave the same email. Keep the counter in the constructor.');
});
