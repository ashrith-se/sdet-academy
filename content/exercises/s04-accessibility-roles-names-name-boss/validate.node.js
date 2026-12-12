import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accessibleName } from './name.js';

test('a button is named by its text', () => {
  assert.equal(accessibleName({ tag: 'button', attrs: {}, text: ' Pay\n   now ' }), 'Pay now', 'Content names a button; collapse whitespace and trim.');
});
test('aria-label beats the visible text', () => {
  assert.equal(accessibleName({ tag: 'button', attrs: { 'aria-label': 'Close dialog' }, text: 'X' }), 'Close dialog', 'aria-label is stronger than the text inside.');
});
test('aria-labelledby beats aria-label', () => {
  assert.equal(accessibleName({ tag: 'button', attrs: { 'aria-label': 'x' }, text: 'y', labelledByText: 'Delete order 42' }), 'Delete order 42', 'aria-labelledby is the strongest source.');
});
test('a form field is named by its label', () => {
  assert.equal(accessibleName({ tag: 'input', attrs: { type: 'email', placeholder: 'you@x.test' }, text: '', labelText: 'Email' }), 'Email', 'The connected <label> beats the placeholder.');
});
test('an input with only a placeholder falls back to it', () => {
  assert.equal(accessibleName({ tag: 'input', attrs: { placeholder: 'Search products' }, text: '' }), 'Search products', 'The placeholder is a last resort for inputs.');
});
test('images are named by alt', () => {
  assert.equal(accessibleName({ tag: 'img', attrs: { alt: 'Organization logo' }, text: '' }), 'Organization logo', 'img uses alt.');
  assert.equal(accessibleName({ tag: 'img', attrs: { alt: '' }, text: '' }), '', 'An empty alt means "decorative": no name.');
});
test('an icon-only button without a label has no name', () => {
  assert.equal(accessibleName({ tag: 'button', attrs: {}, text: '   ' }), '', 'Whitespace is not a name. This is an accessibility defect worth reporting.');
});
test('a plain div is not named from its content', () => {
  assert.equal(accessibleName({ tag: 'div', attrs: {}, text: 'Hello' }), '', 'A generic div gets no name from content.');
  assert.equal(accessibleName({ tag: 'div', attrs: { role: 'button' }, text: 'Hello' }), 'Hello', 'With role button, content names it.');
});
test('title is used when nothing better exists', () => {
  assert.equal(accessibleName({ tag: 'a', attrs: { href: '/x', title: 'Help' }, text: '' }), 'Help', 'title is a late fallback.');
});
test('a placeholder does not name a button or a div', () => {
  assert.equal(accessibleName({ tag: 'button', attrs: { placeholder: 'nope' }, text: '' }), '', 'The placeholder fallback is for input and textarea only.');
});
