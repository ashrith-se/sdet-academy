import { test, expect } from '@playwright/test';
import selectors from './selectors.js';

const PAGE = `
<div id="sidebar"><button class="follow" data-target="sidebarFollow">Follow everyone</button></div>
<user-card data-user="ann"></user-card>
<user-card data-user="bob"></user-card>
<script>
  class UserCard extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: 'open' });
      const who = this.dataset.user;
      const label = who[0].toUpperCase() + who.slice(1);
      root.innerHTML = '<span class="name" data-target="' + (who === 'bob' ? 'bobName' : '') + '">' + label + '</span> <button class="follow" data-target="' + (who === 'ann' ? 'annFollow' : '') + '">Follow</button>';
      if (who === 'ann') root.querySelector('.name').setAttribute('data-name-all', 'y');
    }
  }
  customElements.define('user-card', UserCard);
</script>`;

const expected = { annFollow: 1, bobName: 1, allNames: 2, sidebarFollow: 1 };

for (const key of Object.keys(expected)) {
  test(`selector "${key}" matches exactly its target`, async ({ page }) => {
    await page.setContent(PAGE);
    const sel = selectors?.[key];
    expect(typeof sel === 'string' && sel.length > 0, `selectors.${key} must be a non-empty string`).toBe(true);
    let n, found;
    try {
      const loc = page.locator(sel);
      n = await loc.count();
      found = await loc.evaluateAll((els) => els.map((e) => (e.className === 'name' ? 'name:' + e.textContent : e.textContent)));
    } catch (e) {
      throw new Error(`"${sel}" is not a valid selector: ${String(e.message).split('\n')[0]}`);
    }
    const wantText = { annFollow: ['Follow'], bobName: ['name:Bob'], allNames: ['name:Ann', 'name:Bob'], sidebarFollow: ['Follow everyone'] }[key];
    expect(found, `"${sel}" matched ${n} element(s): ${JSON.stringify(found)}. Expected ${JSON.stringify(wantText)}. Reminder: Playwright CSS pierces open shadow roots, so a bare class can match inside several cards; scope it.`).toEqual(wantText);
    if (key === 'annFollow') {
      const owner = await page.locator(sel).evaluate((el) => el.getRootNode().host?.dataset.user);
      expect(owner, `"${sel}" found a Follow button that belongs to "${owner}", but Ann's was wanted.`).toBe('ann');
    }
  });
}
