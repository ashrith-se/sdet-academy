import { test, expect } from '@playwright/test';
import cases from './cases.js';

const A = `
<header class="hd"><a class="brand" href="/">TestShop</a>
  <form role="search" class="srch">
    <input type="search" name="q" aria-label="Search products" class="s-in" data-target="searchBox">
    <button type="submit" class="s-btn" aria-label="Search" data-target="searchButton">&#128269;</button></form>
  <a href="/cart" class="cart-link">Cart <span class="badge" data-testid="cart-count" data-target="cartBadge">2</span></a></header>
<section class="grid">
  <article class="card"><h3>Tea</h3><p class="price">$3.00</p><button class="btn buy" aria-label="Add Tea to cart">Add</button></article>
  <article class="card"><h3>Cake</h3><p class="price">$4.50</p><button class="btn buy" aria-label="Add Cake to cart" data-target="addCake">Add</button></article>
  <article class="card"><h3>Jam</h3><p class="price" data-target="jamPrice">$2.20</p><button class="btn buy" aria-label="Add Jam to cart">Add</button></article>
</section>
<div class="notice err" role="alert" data-target="paymentError">Payment failed. Try again.</div>
<div role="status" style="display:none">Saved</div>
<table class="cart"><tbody>
  <tr><td>Tea</td><td><a href="#remove-tea" class="rm">Remove</a></td></tr>
  <tr><td>Jam</td><td><a href="#remove-jam" class="rm" data-target="removeJam">Remove</a></td></tr></tbody></table>
<footer><form class="news"><input type="email" name="email" placeholder="Newsletter"><button type="submit">Subscribe</button></form></footer>`;

const B = `
<div class="shell-2">
  <aside class="mini"><form class="news-2"><div class="w"><input type="email" name="email" placeholder="Newsletter"></div><button type="submit" class="go">Subscribe</button></form></aside>
  <nav class="bar-2"><a class="logo-2" href="/">TestShop</a>
    <div class="cart-2"><a href="/cart"><b>Cart</b> <em class="pill" data-testid="cart-count" data-target="cartBadge">2</em></a></div>
    <div class="search-2"><form role="search"><div class="wrap-2"><button type="submit" class="mag" aria-label="Search" data-target="searchButton">&#128269;</button><input type="search" name="q" aria-label="Search products" class="box-2" data-target="searchBox"></div></form></div></nav>
  <main class="body-2"><div class="tiles">
    <div class="tile"><h3>Jam</h3><p class="amt" data-target="jamPrice">$2.20</p><button class="pick" aria-label="Add Jam to cart">Add</button></div>
    <div class="tile"><h3>Tea</h3><p class="amt">$3.00</p><button class="pick" aria-label="Add Tea to cart">Add</button></div>
    <div class="tile"><h3>Cake</h3><p class="amt">$4.50</p><button class="pick" aria-label="Add Cake to cart" data-target="addCake">Add</button></div>
  </div>
  <div class="msg-2" role="alert" data-target="paymentError">Payment failed. Try again.</div>
  <ul class="lines"><li class="line-2"><span>Jam</span><a href="#remove-jam" class="x-2" data-target="removeJam">Remove</a></li><li class="line-2"><span>Tea</span><a href="#remove-tea" class="x-2">Remove</a></li></ul>
  </main>
</div>`;

const KEYS = ['searchBox', 'searchButton', 'cartBadge', 'addCake', 'jamPrice', 'paymentError', 'removeJam'];
for (const [label, html] of [['original page', A], ['restyled page', B]]) {
  test(`every selector catches exactly its suspect on the ${label}`, async ({ page }) => {
    await page.setContent(html);
    const problems = [];
    for (const key of KEYS) {
      const sel = cases?.[key];
      if (typeof sel !== 'string' || sel.length === 0) {
        problems.push(`${key}: write a non-empty selector string`);
        continue;
      }
      let found;
      try {
        found = await page.locator(sel).evaluateAll((els) => els.map((e) => e.dataset.target || '(wrong element)'));
      } catch (e) {
        problems.push(`${key}: "${sel}" is not a valid selector (${String(e.message).split('\n')[0]})`);
        continue;
      }
      if (JSON.stringify(found) !== JSON.stringify([key])) {
        const advice = label === 'restyled page'
          ? 'After the restyle, classes, tags and order changed: use a clue that was meant to stay.'
          : 'Check for look-alikes (the footer Subscribe button, other cards).';
        problems.push(`${key}: "${sel}" matched ${JSON.stringify(found)}, but should match exactly one "${key}". ${advice}`);
      }
    }
    expect(problems, `Some selectors missed their suspect on the ${label}:\n${problems.join('\n')}`).toEqual([]);
  });
}
