import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspect } from './inspect.js';

test('a plain element', () => {
  assert.deepEqual(inspect('<p>Hello</p>'), { tag: 'p', attrs: {}, text: 'Hello' }, 'Expected tag p, no attributes, text Hello.');
});
test('attributes become an object', () => {
  assert.deepEqual(inspect('<a href="/x" class="big">Go</a>'), { tag: 'a', attrs: { href: '/x', class: 'big' }, text: 'Go' }, 'Collect every name="value" pair into attrs.');
});
test('void elements have empty text', () => {
  assert.deepEqual(inspect('<img src="a.png" alt="Logo">'), { tag: 'img', attrs: { src: 'a.png', alt: 'Logo' }, text: '' }, 'img has no closing tag, so text must be an empty string.');
});
test('boolean attributes get an empty string value', () => {
  assert.deepEqual(inspect('<button disabled>Save</button>'), { tag: 'button', attrs: { disabled: '' }, text: 'Save' }, 'disabled has no value in HTML; use "" as its value.');
});
test('values may contain spaces, and surrounding whitespace is ignored', () => {
  assert.deepEqual(inspect('  <input type="text" value="a b" placeholder="Your name">  '), { tag: 'input', attrs: { type: 'text', value: 'a b', placeholder: 'Your name' }, text: '' }, 'Quoted values can hold spaces. Also trim the input first.');
});
test('hyphenated attribute names and digits in tag names', () => {
  assert.deepEqual(inspect('<h1 data-testid="title">Shop</h1>'), { tag: 'h1', attrs: { 'data-testid': 'title' }, text: 'Shop' }, 'Attribute names may contain a hyphen (data-testid) and tag names may contain digits (h1).');
});
