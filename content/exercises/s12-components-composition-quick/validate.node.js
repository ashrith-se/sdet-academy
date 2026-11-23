import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NavBar } from './nav-bar.js';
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

test('goTo clicks the link inside the menu', async () => {
  const page = makeFakePage();
  const nav = new NavBar(page.getByRole('navigation'));
  await nav.goTo('Shop');
  assert.deepEqual(
    page.log,
    ['click role:navigation >> role:link:Shop'],
    'goTo("Shop") should click a link named Shop that is INSIDE the navigation. Start from this.root and use getByRole("link", { name }).',
  );
});

test('goTo uses the name it is given', async () => {
  const page = makeFakePage();
  const nav = new NavBar(page.getByRole('navigation'));
  await nav.goTo('Orders');
  assert.deepEqual(page.log, ['click role:navigation >> role:link:Orders'], 'Use the linkName argument, not a fixed word.');
});

test('the component works with any root', async () => {
  const page = makeFakePage();
  const nav = new NavBar(page.getByTestId('footer'));
  await nav.goTo('Help');
  assert.deepEqual(page.log, ['click testid:footer >> role:link:Help'], 'The component must use the root it was given.');
});
