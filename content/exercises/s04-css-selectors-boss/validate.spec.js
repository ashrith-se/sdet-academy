import { test, expect } from '@playwright/test';
import selectors from './selectors.js';

const ORIGINAL = `
<header class="top"><nav><a href="/">Home</a><a href="/cart">Cart</a></nav></header>
<main class="page">
  <h1 class="title">Checkout</h1>
  <ul class="cart">
    <li class="line"><span class="name">Tea</span> <a href="#" data-action="remove" data-target="removeLinks" class="lnk">Remove</a></li>
    <li class="line"><span class="name">Cake</span> <a href="#" data-action="remove" data-target="removeLinks" class="lnk">Remove</a></li>
    <li class="line"><span class="name">Jam</span> <a href="#" data-action="remove" data-target="removeLinks" class="lnk">Remove</a></li>
  </ul>
  <p class="sum">Total: <strong data-testid="order-total" data-target="total" class="amt">$27.00</strong></p>
  <form id="checkout" aria-label="Checkout">
    <div class="row"><label for="em">Email</label><input id="em" name="email" type="email" data-target="email" class="field"></div>
    <div class="row"><label for="cp">Coupon</label><input id="cp" name="coupon" type="text" data-target="coupon" class="field"></div>
    <button type="submit" class="btn-primary" data-target="placeOrder">Place order</button>
  </form>
</main>
<footer><form id="news"><input name="email" type="email" placeholder="Newsletter"><button type="submit" class="btn-primary">Subscribe</button></form></footer>`;

const REDESIGN = `
<div class="shell">
  <aside class="promo"><form id="news"><div class="g"><input name="email" type="email" placeholder="Newsletter"></div><button type="submit" class="cta">Subscribe</button></form></aside>
  <section class="content">
    <h2 class="hero">Your basket</h2>
    <div class="basket"><div class="lines">
      <div class="cart-row"><b>Tea</b><div><a href="#" data-action="remove" data-target="removeLinks" class="x-link">Remove</a></div></div>
      <div class="cart-row"><b>Cake</b><div><a href="#" data-action="remove" data-target="removeLinks" class="x-link">Remove</a></div></div>
      <div class="cart-row"><b>Jam</b><div><a href="#" data-action="remove" data-target="removeLinks" class="x-link">Remove</a></div></div>
    </div></div>
    <form id="checkout" aria-label="Checkout">
      <fieldset class="grp"><div class="inp"><label for="coupon-x">Coupon</label><div class="wrap"><input id="coupon-x" name="coupon" type="text" data-target="coupon" class="box"></div></div></fieldset>
      <fieldset class="grp"><div class="inp"><label for="mail-x">Email</label><div class="wrap"><input id="mail-x" name="email" type="email" data-target="email" class="box"></div></div></fieldset>
      <div class="actions"><button type="submit" class="cta big" data-target="placeOrder">Place order</button></div>
    </form>
    <div class="totals"><span>Total</span> <em data-testid="order-total" data-target="total" class="money">$27.00</em></div>
  </section>
</div>`;

const expected = { email: 1, coupon: 1, placeOrder: 1, removeLinks: 3, total: 1 };

for (const [label, html] of [['original page', ORIGINAL], ['redesigned page', REDESIGN]]) {
  for (const key of Object.keys(expected)) {
    test(`${key} selector hits exactly its target on the ${label}`, async ({ page }) => {
      await page.setContent(html);
      const sel = selectors?.[key];
      expect(typeof sel === 'string' && sel.length > 0, `selectors.${key} must be a non-empty string`).toBe(true);
      let found;
      try {
        found = await page.locator(sel).evaluateAll((els) => els.map((e) => e.dataset.target || '(something else)'));
      } catch (e) {
        throw new Error(`"${sel}" is not a valid selector: ${String(e.message).split('\n')[0]}`);
      }
      const hint = label === 'redesigned page'
        ? ' This worked (or not) after the redesign: classes, ids, wrappers and order changed. Use stable attributes.'
        : ' Two similar elements may exist (footer newsletter form). Scope to the checkout form.';
      expect(found, `"${sel}" matched ${JSON.stringify(found)} but should match ${expected[key]} x "${key}".${hint}`).toEqual(Array(expected[key]).fill(key));
    });
  }
}
