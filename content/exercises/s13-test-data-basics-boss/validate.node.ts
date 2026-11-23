import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeUser, makeBadEmailUser, signUp } from './factory.ts';

const base = process.env.PRACTICE_URL ?? '';

test('a default user is complete and unique', () => {
  const a = makeUser();
  const b = makeUser();
  assert.notEqual(a.email, b.email, 'Two default users must have different emails.');
  assert.equal(a.terms, true, 'A default user accepts the terms.');
  assert.ok(a.email.endsWith('@example.test'), 'Use the made-up domain @example.test.');
});

test('overrides replace only the fields you name', () => {
  const user = makeUser({ plan: 'pro', newsletter: true });
  assert.equal(user.plan, 'pro', 'The override plan: "pro" should win over the default.');
  assert.equal(user.newsletter, true, 'The override newsletter: true should win.');
  assert.equal(user.country, 'NL', 'Fields you did not override keep their default value.');
});

test('the shop accepts a normal user and keeps the plan', async () => {
  const res = await signUp(base, makeUser({ plan: 'pro' }));
  assert.equal(res.status, 201, 'A normal user should be accepted with status 201.');
  assert.equal(res.body.plan, 'pro', 'The shop should answer with the plan we asked for.');
});

test('the shop refuses a bad email', async () => {
  const res = await signUp(base, makeBadEmailUser());
  assert.equal(res.status, 400, 'An email without @ must be refused with status 400. Is the email override applied?');
  assert.ok(res.body.errors && res.body.errors.email, 'The answer should name the email as the problem.');
});
