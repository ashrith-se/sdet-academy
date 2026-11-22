import { test, expect } from '@playwright/test';
import xpaths from './xpaths.js';

const A = `
<table class="grid"><thead><tr><th>Item</th><th>Price</th><th></th></tr></thead>
<tbody>
  <tr><td>Tea</td><td data-target="teaPrice">$3.00</td><td><button>Buy</button></td></tr>
  <tr><td>Cake</td><td>$4.50</td><td><button data-target="cakeBuy">Buy</button></td></tr>
  <tr data-target="lastRow"><td>Jam</td><td>$2.20</td><td><button>Buy</button></td></tr>
</tbody></table>
<form id="f1" data-target="couponForm"><input name="coupon"></form>
<p>See the <a href="/docs" data-target="docsLink">Docs</a>, the <a href="/old">Old Docs</a> or the <a href="/faq">FAQ</a>.</p>`;

const B = `
<section class="x"><div class="shell"><table class="grid2"><thead><tr><th>Item</th><th>Price</th><th></th></tr></thead>
<tbody class="rows">
  <tr class="r"><td><b>Jam </b></td><td>$2.20</td><td><span><button>Buy</button></span></td></tr>
  <tr class="r"><td>Cake</td><td>$4.50</td><td><span><button data-target="cakeBuy">Buy</button></span></td></tr>
  <tr class="r" data-target="lastRow"><td> Tea</td><td data-target="teaPrice">$3.00</td><td><span><button>Buy</button></span></td></tr>
</tbody></table></div></section>
<aside><form id="f1" data-target="couponForm"><div class="w"><div class="w2"><input name="coupon"></div></div></form></aside>
<p><a href="/old">Old Docs</a> | <a href="/faq">FAQ</a> | <a href="/docs" data-target="docsLink"> Docs </a></p>`;

const expected = { teaPrice: 1, cakeBuy: 1, lastRow: 1, couponForm: 1, docsLink: 1 };

for (const [label, html] of [['original page', A], ['rearranged page', B]]) {
  for (const key of Object.keys(expected)) {
    test(`${key} XPath hits exactly its target on the ${label}`, async ({ page }) => {
      await page.setContent(html);
      const xp = xpaths?.[key];
      expect(typeof xp === 'string' && xp.length > 0, `xpaths.${key} must be a non-empty string`).toBe(true);
      let found;
      try {
        found = await page.locator(`xpath=${xp}`).evaluateAll((els) => els.map((e) => e.dataset.target || '(something else)'));
      } catch (e) {
        throw new Error(`"${xp}" is not a valid XPath: ${String(e.message).split('\n')[0]}`);
      }
      const hint = label === 'rearranged page'
        ? ' After the rearrangement positions changed and wrappers appeared. Match on text and relationships, normalize-space() trims stray spaces, ancestor:: climbs through wrappers.'
        : ' Check the condition: which element should the predicate [...] be attached to?';
      expect(found, `"${xp}" matched ${JSON.stringify(found)} but should match exactly one "${key}".${hint}`).toEqual([key]);
    });
  }
}
