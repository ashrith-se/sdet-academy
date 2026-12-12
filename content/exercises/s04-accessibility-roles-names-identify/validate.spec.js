import { test, expect } from '@playwright/test';
import answers from './answers.js';

const PAGE = `
<header><nav aria-label="Main"><a href="/">Home</a></nav></header>
<main>
  <h1>Checkout</h1>
  <h2 data-id="summary">Order summary</h2>
  <label for="em">Email</label><input id="em" type="email" data-id="email">
  <input type="checkbox" id="tos" data-id="terms"><label for="tos">I accept the terms</label>
  <button data-id="pay">Pay now</button>
  <button aria-label="Close dialog" data-id="close">X</button>
  <a href="/help" data-id="help">Help center</a>
  <img src="logo.png" alt="Organization logo" data-id="logo">
  <div role="alert" data-id="alert">Card declined</div>
</main>`;

const keys = ['email', 'terms', 'pay', 'close', 'help', 'logo', 'summary', 'alert'];
for (const key of keys) {
  test(`${key}: role and name find exactly this element`, async ({ page }) => {
    await page.setContent(PAGE);
    const a = answers?.[key];
    expect(a && typeof a.role === 'string' && a.role.length > 0, `answers.${key} needs a role (a string such as "button").`).toBe(true);
    const opts = a.name ? { name: a.name, exact: true } : {};
    const found = await page.getByRole(a.role, opts).evaluateAll((els) => els.map((e) => e.dataset.id ?? '(another element)'));
    expect(found, `getByRole('${a.role}'${a.name ? `, { name: '${a.name}' }` : ''}) found ${JSON.stringify(found)} but should find only ["${key}"]. Check the role of the element and where its name comes from.`).toEqual([key]);
  });
}
