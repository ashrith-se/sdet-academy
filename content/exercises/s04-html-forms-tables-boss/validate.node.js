import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderList, renderTable } from './render.js';

test('an unordered list uses ul and li', () => {
  assert.equal(renderList(['Tea', 'Cake']), '<ul><li>Tea</li><li>Cake</li></ul>', 'Expected <ul><li>Tea</li><li>Cake</li></ul>. Did .join("") remove the commas?');
});
test('ordered = true switches to ol', () => {
  assert.equal(renderList(['a', 'b'], true), '<ol><li>a</li><li>b</li></ol>', 'The second argument true must produce <ol>...</ol>.');
});
test('an empty list is still a valid list', () => {
  assert.equal(renderList([]), '<ul></ul>', 'No items should give <ul></ul>.');
});
test('a table has thead with th scope=col and tbody with td', () => {
  assert.equal(
    renderTable(['Name', 'Qty'], [['Tea', 2], ['Cake', 1]]),
    '<table><thead><tr><th scope="col">Name</th><th scope="col">Qty</th></tr></thead><tbody><tr><td>Tea</td><td>2</td></tr><tr><td>Cake</td><td>1</td></tr></tbody></table>',
    'Check the exact shape: table > thead > tr > th scope="col", then tbody > tr > td. Numbers must become text.',
  );
});
test('an empty table body is allowed', () => {
  assert.equal(renderTable(['A'], []), '<table><thead><tr><th scope="col">A</th></tr></thead><tbody></tbody></table>', 'No rows should still give an empty <tbody></tbody>.');
});
test('special characters are escaped, ampersand first', () => {
  assert.equal(renderList(['<b>Tom & Jerry</b>']), '<ul><li>&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;</li></ul>', 'Escape & < > so text cannot become tags. Replace & first or you will double-escape.');
  assert.equal(renderTable(['A&B'], [['<x>']]), '<table><thead><tr><th scope="col">A&amp;B</th></tr></thead><tbody><tr><td>&lt;x&gt;</td></tr></tbody></table>', 'Header and cell text must be escaped too.');
});
