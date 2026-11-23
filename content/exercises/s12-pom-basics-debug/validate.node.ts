import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LoginPage } from './login-page.ts';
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

test('after a good login the welcome message is ready', async () => {
  const page = makeFakePage();
  const login = new LoginPage(page);
  await login.open();
  await login.login('user@example.test', 'Password123!');
  assert.equal(
    await login.welcomeMessage(),
    'Welcome, user@example.test',
    'The welcome message was empty. The click had not finished when login() returned. Does every action use await?',
  );
});

test('after a bad login there is no welcome message', async () => {
  const page = makeFakePage();
  const login = new LoginPage(page);
  await login.login('user@example.test', 'wrong-password');
  assert.equal(await login.welcomeMessage(), '', 'A wrong password must not give a welcome message.');
});

test('login still fills both fields', async () => {
  const page = makeFakePage();
  await new LoginPage(page).login('user@example.test', 'Password123!');
  assert.equal(page.fields['label:Email'], 'user@example.test', 'Email must be filled.');
  assert.equal(page.fields['label:Password'], 'Password123!', 'Password must be filled.');
});
