import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Page, LoginPage, CartPage, page } from './pages.ts';
test('the exported page is a cart page', () => {
  assert.equal(page.url(), 'http://localhost:4320/cart.html', 'page.url() should join the base URL and "/cart.html".');
  assert.equal(page.title(), 'Your cart', 'The cart page title is "Your cart".');
});
test('login page keeps working', () => {
  const l = new LoginPage('http://x.test');
  assert.equal(l.url(), 'http://x.test/login.html', 'LoginPage URL.');
  assert.equal(l.title(), 'Login', 'LoginPage title.');
});
test('static counter counts created pages', () => {
  const before = Page.pagesCreated;
  new CartPage('http://x.test');
  new LoginPage('http://x.test');
  assert.equal(Page.pagesCreated, before + 2, 'Each constructed page increases the static counter by 1.');
});
