import { test, expect } from '@playwright/test';
import selectors from './selectors.js';

const OLD = `
<div class="wrapper">
  <div class="header"><a class="logo" href="/">Shop</a>
    <div class="nav-links"><a href="/products">Products</a><a href="/cart" data-target="cartLink">Cart</a></div></div>
  <div class="login-box"><h2>Sign in</h2>
    <div class="field"><input type="email" name="email" placeholder="Email" class="inp" data-target="emailField"></div>
    <div class="field"><input type="password" name="password" class="inp" data-target="passwordField"></div>
    <button class="btn btn-green" data-testid="login-submit" data-target="submit">Sign in</button></div>
</div>`;

const NEW = `
<main class="page-x">
  <nav class="top-x"><div class="links-x"><a href="/cart" class="c-x" data-target="cartLink"><i></i>Cart</a><a href="/products" class="p-x">Products</a></div><a class="brand-x" href="/">Shop</a></nav>
  <section class="card-x"><h1 class="t-x">Welcome back</h1>
    <form class="f-x">
      <label class="row-x"><span>Password</span><div class="w-x"><input class="i-x" type="password" name="password" data-target="passwordField"></div></label>
      <label class="row-x"><span>Email</span><div class="w-x"><input class="i-x" type="email" name="email" data-target="emailField"></div></label>
      <div class="actions-x"><button class="primary-x" data-testid="login-submit" data-target="submit">Sign in</button></div>
    </form>
  </section>
</main>`;

const KEYS = ['emailField', 'passwordField', 'submit', 'cartLink'];
for (const [label, html] of [['old page', OLD], ['redesigned page', NEW]]) {
  test(`every selector hits exactly its target on the ${label}`, async ({ page }) => {
    await page.setContent(html);
    const problems = [];
    for (const key of KEYS) {
      const sel = selectors?.[key];
      if (typeof sel !== 'string' || sel.length === 0) {
        problems.push(`${key}: write a non-empty selector string`);
        continue;
      }
      let found;
      try {
        found = await page.locator(sel).evaluateAll((els) => els.map((e) => e.dataset.target || '(something else)'));
      } catch (e) {
        problems.push(`${key}: "${sel}" is not a valid selector`);
        continue;
      }
      if (JSON.stringify(found) !== JSON.stringify([key])) {
        problems.push(`${key}: "${sel}" matched ${JSON.stringify(found)} but should match exactly one "${key}". Use a promise-type attribute (name, data-testid, href, type), not classes, wrappers or positions.`);
      }
    }
    expect(problems, `Problems on the ${label}:\n${problems.join('\n')}`).toEqual([]);
  });
}
