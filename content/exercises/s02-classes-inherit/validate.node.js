import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Page, LoginPage } from './pages.js';

test('LoginPage is a Page', () => {
  assert.ok(new LoginPage() instanceof Page, 'LoginPage must extend Page: `class LoginPage extends Page`.');
});
test('the constructor sets the path through super', () => {
  assert.equal(new LoginPage().path, '/login', 'Call super("/login") in the constructor so Page sets the path.');
});
test('describe extends the parent description', () => {
  assert.equal(new LoginPage().describe(), 'page at /login (login form)', 'Expected "page at /login (login form)". Use super.describe() and add " (login form)".');
  assert.equal(new Page('/x').describe(), 'page at /x', 'The parent class itself must stay unchanged.');
});
test('fields lists the form fields', () => {
  assert.deepEqual(new LoginPage().fields(), ['email', 'password'], 'fields() should return ["email", "password"].');
});
