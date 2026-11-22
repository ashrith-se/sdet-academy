import { test, expect } from '@playwright/test';
import answers from './reach.js';

const PAGE = `
<x-panel></x-panel>
<x-secret></x-secret>
<script>
  customElements.define('x-card', class extends HTMLElement {
    connectedCallback() { this.attachShadow({ mode: 'open' }).innerHTML = '<button class="save">Save</button>'; }
  });
  customElements.define('x-panel', class extends HTMLElement {
    connectedCallback() { this.attachShadow({ mode: 'open' }).innerHTML = '<x-card></x-card>'; }
  });
  customElements.define('x-secret', class extends HTMLElement {
    connectedCallback() { this.attachShadow({ mode: 'closed' }).innerHTML = '<button class="hidden-btn">Secret</button>'; }
  });
</script>`;

test('nestedSave finds the Save button two shadow roots deep', async ({ page }) => {
  await page.setContent(PAGE);
  const sel = answers?.nestedSave;
  expect(typeof sel === 'string' && sel.length > 0, 'nestedSave must be a non-empty selector string').toBe(true);
  let texts;
  try {
    texts = await page.locator(sel).allTextContents();
  } catch (e) {
    throw new Error(`"${sel}" is not a valid selector: ${String(e.message).split('\n')[0]}`);
  }
  expect(texts, `"${sel}" should match exactly the Save button (1 element). Playwright CSS pierces open shadow roots, so a descendant selector can cross both.`).toEqual(['Save']);
});

test('your facts about shadow DOM match the real browser', async ({ page }) => {
  await page.setContent(PAGE);
  const truth = {
    closedReachable: (await page.locator('x-secret button').count()) > 0,
    xpathPierces: (await page.locator('xpath=//button').count()) > 0,
    documentQuerySelectorSees: await page.evaluate(() => document.querySelector('x-card button') !== null),
  };
  expect(answers?.closedReachable, `closedReachable is really ${truth.closedReachable}: closed roots hide their content from outside tools.`).toBe(truth.closedReachable);
  expect(answers?.xpathPierces, `xpathPierces is really ${truth.xpathPierces}: XPath does not cross shadow boundaries.`).toBe(truth.xpathPierces);
  expect(answers?.documentQuerySelectorSees, `documentQuerySelectorSees is really ${truth.documentQuerySelectorSees}: document.querySelector stops at shadow boundaries.`).toBe(truth.documentQuerySelectorSees);
});
