import { test, expect } from '@playwright/test';
import selectors from './selectors.js';

const PAGE = `
<nav><ul id="menu">
  <li><span><a data-target="menuLinks" href="/tea">Tea</a></span></li>
  <li><span><a data-target="menuLinks" href="/cake">Cake</a></span></li>
  <li><span><a data-target="menuLinks" href="/jam">Jam</a></span></li>
</ul></nav>
<div class="card"><button class="btn-primary">Buy</button></div>
<div class="card featured"><button class="btn-primary" data-target="buy">Buy</button></div>
<div class="card"><button class="btn-primary">Buy</button></div>
<p>Total: <span id="order-total" data-target="total">$27</span></p>
<form>
  <input type="text" name="nickname">
  <input type="email" name="email" data-target="emailField">
</form>`;

const expected = { total: 1, buy: 1, menuLinks: 3, emailField: 1 };
const advice = {
  total: 'Compare the id in your selector with the id in the HTML, character by character.',
  buy: 'Several buttons share the class btn-primary. Add the featured card to narrow it down.',
  menuLinks: 'The links are not direct children of li (there is a span in between). Use a descendant (space) instead of >.',
  emailField: 'The email input has type="email", not "text".',
};

for (const key of Object.keys(expected)) {
  test(`selector "${key}" matches exactly its target`, async ({ page }) => {
    await page.setContent(PAGE);
    const sel = selectors?.[key];
    expect(typeof sel, `selectors.${key} must be a string`).toBe('string');
    let found;
    try {
      found = await page.locator(sel).evaluateAll((els) => els.map((e) => e.dataset.target || '(something else)'));
    } catch (e) {
      throw new Error(`"${sel}" is not a valid selector: ${String(e.message).split('\n')[0]}`);
    }
    expect(found, `"${sel}" should match ${expected[key]} element(s), all of them the ${key} target; it matched ${JSON.stringify(found)}. ${advice[key]}`).toEqual(Array(expected[key]).fill(key));
  });
}
