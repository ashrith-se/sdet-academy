import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tag } from './tag.js';

test('a plain element has an opening tag, text and a closing tag', () => {
  assert.equal(tag('p', 'Hello'), '<p>Hello</p>', 'Expected <p>Hello</p>. Did you wrap the text between <p> and </p>?');
});
test('attributes sit inside the opening tag with double quotes', () => {
  assert.equal(tag('a', 'Docs', { href: '/docs' }), '<a href="/docs">Docs</a>', 'Expected <a href="/docs">Docs</a>: name="value" with double quotes, one space before each attribute.');
});
test('several attributes keep their order', () => {
  assert.equal(tag('a', 'Docs', { href: '/docs', class: 'big' }), '<a href="/docs" class="big">Docs</a>', 'Join the attributes in the order given, each preceded by a single space.');
});
test('void elements have no closing tag and no text', () => {
  assert.equal(tag('img', '', { src: 'a.png', alt: 'Logo' }), '<img src="a.png" alt="Logo">', 'img is a void element: return only the opening tag, never </img>.');
  assert.equal(tag('br', ''), '<br>', 'br is void too, and with no attributes there must be no stray space.');
});
