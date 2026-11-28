import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './shop-notes.js';

// The hidden test reads the same live page and works out the true answers itself.
let html = '';
before(async () => {
  const response = await fetch(new URL('/shop.html', process.env.PRACTICE_URL));
  assert.equal(response.status, 200, 'The practice page /shop.html must load.');
  html = await response.text();
});

test('columnCount is the number of <th> headings', () => {
  const head = /<thead>([\s\S]*?)<\/thead>/.exec(html)[1];
  const truth = (head.match(/<th\b/g) ?? []).length;
  assert.strictEqual(answers.columnCount, truth, `You wrote ${answers.columnCount}. Find <thead> and count the <th> tags inside it.`);
});
test('categoryOptionCount is the number of <option> tags in the category select', () => {
  const select = /<select id="category"[^>]*>([\s\S]*?)<\/select>/.exec(html)[1];
  const truth = (select.match(/<option\b/g) ?? []).length;
  assert.strictEqual(answers.categoryOptionCount, truth, `You wrote ${answers.categoryOptionCount}. Count every <option> inside the <select id="category">, including the first one called All.`);
});
test('searchTestId is the data-testid of the search input', () => {
  const truth = /<input id="search"[^>]*data-testid="([^"]+)"/.exec(html)[1];
  assert.equal(answers.searchTestId, truth, `You wrote "${answers.searchTestId}". Find <input id="search" ...> and copy its data-testid value.`);
});
test('navLabel is the aria-label of the <nav>', () => {
  const truth = /<nav[^>]*aria-label="([^"]+)"/.exec(html)[1];
  assert.equal(answers.navLabel, truth, `You wrote "${answers.navLabel}". Copy the aria-label value from the <nav> tag.`);
});
test('cartHeadingId is the id of the Cart heading', () => {
  const truth = /<h2 id="([^"]+)">Cart<\/h2>/.exec(html)[1];
  assert.equal(answers.cartHeadingId, truth, `You wrote "${answers.cartHeadingId}". Find the <h2> that says Cart and copy its id.`);
});
test('productRowsInFirstHtml is the number of <tr> rows inside the body of the products table', () => {
  const body = /<tbody id="rows">([\s\S]*?)<\/tbody>/.exec(html)[1];
  const truth = (body.match(/<tr\b/g) ?? []).length;
  assert.strictEqual(answers.productRowsInFirstHtml, truth, `You wrote ${answers.productRowsInFirstHtml}. Look at <tbody id="rows"> in the printed HTML. JavaScript fills it later, so how many rows are in it now?`);
});
