import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectPractice } from './inspect.js';

test('the login page facts', async () => {
  const r = await inspectPractice(process.env.PRACTICE_URL);
  assert.equal(r.login.title, 'Sign in', 'The <title> text is "Sign in".');
  assert.equal(r.login.formId, 'login-form', 'The form has an id.');
  assert.deepEqual(r.login.inputs, [{ id: 'email', type: 'email' }, { id: 'password', type: 'password' }], 'Two inputs, in page order, each with its id and type.');
  assert.equal(r.login.buttonText, 'Login', 'The submit button says Login.');
  assert.equal(r.login.scriptSrc, '/login.js', 'The page loads /login.js.');
});
test('searching the products API for "mug"', async () => {
  const r = await inspectPractice(process.env.PRACTICE_URL);
  assert.deepEqual(r.mugs, ['Assertion Mug'], 'GET /api/products?q=mug returns one product. The names are in data.items[].name.');
});
