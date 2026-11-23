import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShopPage, NavBar, Toast } from './shop-page.ts';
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

test('ShopPage is built from a NavBar and a Toast', () => {
  const shop = new ShopPage(makeFakePage());
  assert.ok(shop.nav instanceof NavBar, 'shop.nav should be a NavBar. Write this.nav = new NavBar(page) in the constructor.');
  assert.ok(shop.toast instanceof Toast, 'shop.toast should be a Toast. Write this.toast = new Toast(page) in the constructor.');
});

test('ShopPage does not extend another class', () => {
  assert.equal(Object.getPrototypeOf(ShopPage.prototype), Object.prototype, 'ShopPage must be a plain class. Use parts (composition), not extends.');
});

test('open and openOrders use the page and the menu', async () => {
  const page = makeFakePage();
  const shop = new ShopPage(page);
  await shop.open();
  await shop.openOrders();
  assert.deepEqual(page.log, ['goto /shop.html', 'click role:navigation >> role:link:Orders'], 'open() goes to /shop.html. openOrders() clicks the Orders link in the menu.');
});

test('readToast returns the status text', async () => {
  const page = makeFakePage();
  page.state.statusText = 'Added to cart';
  assert.equal(await new ShopPage(page).readToast(), 'Added to cart', 'readToast() should return the text of the status area through the Toast part.');
});

test('two pages keep their own parts', async () => {
  const a = makeFakePage();
  const b = makeFakePage();
  const shopA = new ShopPage(a);
  const shopB = new ShopPage(b);
  await shopB.openOrders();
  assert.equal(a.log.length, 0, 'Page A should do nothing when shop B acts. Each ShopPage needs its own NavBar built from its own page.');
  assert.equal(b.log.length, 1, 'Page B should record the click.');
  assert.notEqual(shopA.nav, shopB.nav, 'Each ShopPage needs its own NavBar object.');
});
