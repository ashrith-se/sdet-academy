import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BrowserHistory } from './history.js';

test('a new history starts at the start page', () => {
  const h = new BrowserHistory('A');
  assert.equal(h.current, 'A', 'current should be the start URL.');
  assert.equal(h.canGoBack, false, 'Nothing before the first entry.');
  assert.equal(h.canGoForward, false, 'Nothing after the last entry.');
  assert.equal(new BrowserHistory().current, 'about:blank', 'The default start page is about:blank.');
});
test('visit, back and forward move through the list', () => {
  const h = new BrowserHistory('A');
  h.visit('B'); h.visit('C');
  assert.equal(h.current, 'C', 'After two visits we are on C.');
  assert.equal(h.back(), true, 'back() returns true when it moved.');
  assert.equal(h.current, 'B', 'Back from C is B.');
  assert.equal(h.forward(), true, 'forward() returns true when it moved.');
  assert.equal(h.current, 'C', 'Forward from B is C.');
});
test('back and forward at the ends do nothing and return false', () => {
  const h = new BrowserHistory('A');
  assert.equal(h.back(), false, 'back() at the first entry returns false.');
  assert.equal(h.forward(), false, 'forward() at the last entry returns false.');
  assert.equal(h.current, 'A', 'And the current page stays the same.');
});
test('visiting after going back throws away the forward entries', () => {
  const h = new BrowserHistory('A');
  h.visit('B'); h.visit('C'); h.back(); h.visit('D');
  assert.deepEqual(h.entries, ['A', 'B', 'D'], 'After back to B and visiting D the list must be [A, B, D]: C is gone.');
  assert.equal(h.canGoForward, false, 'There is nothing to go forward to after a new visit.');
});
test('visiting the current page again adds nothing', () => {
  const h = new BrowserHistory('A');
  h.visit('A');
  assert.deepEqual(h.entries, ['A'], 'Visiting the page you are on does not add an entry.');
});
test('replace swaps the current entry only', () => {
  const h = new BrowserHistory('A');
  h.visit('B'); h.replace('B2');
  assert.deepEqual(h.entries, ['A', 'B2'], 'replace changes the current entry without adding one.');
  h.back();
  assert.equal(h.current, 'A', 'Back goes to A, because B2 took the place of B.');
});
test('entries returns a copy', () => {
  const h = new BrowserHistory('A');
  h.entries.push('HACK');
  assert.deepEqual(h.entries, ['A'], 'Changing the returned array must not change the real history.');
});
