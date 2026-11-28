import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShopPage, type Item } from './shop-page.ts';

const items: Item[] = [
  { name: 'pen', cents: 500, qty: 2 },
  { name: 'book', cents: 250, qty: 1 },
];

function fakePage() {
  const calls: string[] = [];
  return {
    calls,
    async fill(selector: string, text: string) { calls.push('fill ' + selector + ' ' + text); },
    async click(selector: string) { calls.push('click ' + selector); },
  };
}

test('the page still searches through the browser page', async () => {
  const page = fakePage();
  await new ShopPage(page).search('pen');
  assert.deepEqual(page.calls, ['fill #q pen', 'click #go'], 'search must fill #q with the term and then click #go. Do not change search.');
});

test('with the real helper the texts are the same as before', () => {
  const shop = new ShopPage(fakePage());
  assert.equal(shop.totalText(items), '$12.50', 'The total of 2 x 500 and 1 x 250 cents is 1250 cents, which is $12.50.');
  assert.equal(shop.lineText(items[0]), 'pen: $10.00', 'A line reads: name, a colon, a space, then the price of qty x cents.');
});

test('totalText asks the helper for the total and the format', () => {
  const fake = { total: () => 42, format: (c: number) => 'FMT' + c };
  const shop = new ShopPage(fakePage(), fake);
  assert.equal(shop.totalText(items), 'FMT42', 'totalText must return this.prices.format(this.prices.total(items)). It still does its own math.');
});

test('lineText asks the helper for the format', () => {
  const fake = { total: () => 0, format: (c: number) => 'FMT' + c };
  const shop = new ShopPage(fakePage(), fake);
  assert.equal(shop.lineText(items[0]), 'pen: FMT1000', 'lineText must use this.prices.format(item.cents * item.qty). It still does its own math.');
});
