import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countElements } from './count.js';

const PAGE = '<body><button>Go</button><p>Some <b>bold</b> text<br/>more<BR></p><input-group><input type="text"></input-group></body>';
test('only real opening tags of that name count', () => {
  assert.equal(countElements(PAGE, 'b'), 1, 'Only one <b> element. <body>, <button> and <br> merely start with the same letter.');
});
test('self-closing and uppercase tags are counted', () => {
  assert.equal(countElements(PAGE, 'br'), 2, '<br/> and <BR> are both br elements (HTML tag names are case-insensitive).');
});
test('custom elements with a longer name are different tags', () => {
  assert.equal(countElements(PAGE, 'input'), 1, '<input-group> is a different element from <input>.');
});
test('closing tags and missing tags', () => {
  assert.equal(countElements('</b></p>', 'b'), 0, 'A closing tag does not open anything.');
  assert.equal(countElements('<p>x</p>', 'table'), 0, 'No tables.');
});
