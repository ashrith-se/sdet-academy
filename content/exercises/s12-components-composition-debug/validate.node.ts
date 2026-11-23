import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShopPage } from './shop-page.ts';
// A tiny pretend page. It records what a page object does, so no browser is needed.
// Each action waits a few milliseconds, like a real browser does.
function makeFakePage() {
  const log = [];
  const fields = {};
  const state = { loggedIn: false, cartCount: 0 };
  const wait = () => new Promise((resolve) => setTimeout(resolve, 5));
  const roleName = (role, options) => (options && options.name ? `role:${role}:${options.name}` : `role:${role}`);
  function locator(path) {
    return {
      path,
      async fill(value) {
        await wait();
        log.push(`fill ${path} = ${value}`);
        fields[path] = value;
      },
      async click() {
        await wait();
        log.push(`click ${path}`);
        if (path === 'role:button:Login') state.loggedIn = fields['label:Password'] === 'Password123!';
        if (path === 'role:button:Add to cart') state.cartCount += 1;
      },
      async textContent() {
        // Read the state NOW, then wait. A click that was not awaited has not finished yet.
        let value = '';
        if (path === 'role:status' && state.statusText !== undefined) value = state.statusText;
        else if (path === 'role:status') value = state.loggedIn ? `Welcome, ${fields['label:Email']}` : '';
        else if (path === 'testid:cart-count') value = String(state.cartCount);
        await wait();
        return value;
      },
      getByRole: (role, options) => locator(`${path} >> ${roleName(role, options)}`),
      getByLabel: (text) => locator(`${path} >> label:${text}`),
      getByText: (text) => locator(`${path} >> text:${text}`),
      getByTestId: (id) => locator(`${path} >> testid:${id}`),
      locator: (css) => locator(`${path} >> css:${css}`),
    };
  }
  return {
    log,
    fields,
    state,
    async goto(url) {
      await wait();
      log.push(`goto ${url}`);
    },
    getByRole: (role, options) => locator(roleName(role, options)),
    getByLabel: (text) => locator(`label:${text}`),
    getByText: (text) => locator(`text:${text}`),
    getByTestId: (id) => locator(`testid:${id}`),
    locator: (css) => locator(`css:${css}`),
  };
}

test('one page counts its own products', async () => {
  const page = makeFakePage();
  const shop = new ShopPage(page);
  await shop.addProduct();
  await shop.addProduct();
  assert.equal(await shop.cartCount(), 2, 'Two products were added, so the badge should say 2.');
});

test('two pages do not share a badge', async () => {
  const pageA = makeFakePage();
  const pageB = makeFakePage();
  const shopA = new ShopPage(pageA);
  const shopB = new ShopPage(pageB);
  await shopA.addProduct();
  await shopA.addProduct();
  await shopB.addProduct();
  assert.equal(await shopA.cartCount(), 2, 'Page A has two products.');
  assert.equal(
    await shopB.cartCount(),
    1,
    'Page B has one product but reports another number. The badge was created once and reused for every page. Create it inside the constructor.',
  );
});
