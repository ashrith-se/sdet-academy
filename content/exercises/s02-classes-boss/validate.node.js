import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LoginPage } from './login-page.js';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
function fakePage(texts = {}) {
  const calls = [];
  return {
    calls,
    fill: async (sel, value) => { await delay(5); calls.push(['fill', sel, value]); },
    click: async (sel) => { await delay(1); calls.push(['click', sel]); },
    text: async (sel) => texts[sel] ?? '',
  };
}

test('login fills email, then password, then clicks submit, in order', async () => {
  const page = fakePage();
  const result = await new LoginPage(page).login('user@example.test', 'Password123!');
  assert.deepEqual(page.calls, [['fill', '#email', 'user@example.test'], ['fill', '#password', 'Password123!'], ['click', '#submit']], 'Expected fill #email, fill #password, click #submit, IN ORDER. Await each call (the fake page is slow on purpose).');
  assert.ok(result instanceof LoginPage, 'login() should resolve with `this` so calls can be chained.');
});
test('invalid input throws before touching the page', async () => {
  for (const [email, password] of [['', 'x'], ['nope', 'x'], [undefined, 'x'], ['a@b.test', ''], ['a@b.test', undefined], [42, 'x']]) {
    const page = fakePage();
    await assert.rejects(new LoginPage(page).login(email, password), /Invalid credentials input/, `login(${JSON.stringify(email)}, ${JSON.stringify(password)}) should reject with "Invalid credentials input".`);
    assert.deepEqual(page.calls, [], 'The page must not be touched when the input is invalid.');
  }
});
test('errorMessage returns trimmed text or null', async () => {
  assert.equal(await new LoginPage(fakePage({ '#error': '  Invalid email or password ' })).errorMessage(), 'Invalid email or password', 'The text should be trimmed.');
  assert.equal(await new LoginPage(fakePage({ '#error': '   ' })).errorMessage(), null, 'Whitespace-only text means no error: null.');
  assert.equal(await new LoginPage(fakePage()).errorMessage(), null, 'Empty text means no error: null.');
});
test('isLoggedIn depends on the welcome text', async () => {
  assert.equal(await new LoginPage(fakePage({ '#welcome': 'Welcome back' })).isLoggedIn(), true, 'Welcome text present: logged in.');
  assert.equal(await new LoginPage(fakePage()).isLoggedIn(), false, 'No welcome text: not logged in.');
});
test('the page helper and selectors are private', () => {
  const lp = new LoginPage(fakePage());
  assert.deepEqual(Object.keys(lp), [], 'Keep the page helper in a private #field so tests cannot reach into the internals.');
  assert.equal(LoginPage.SELECTORS, undefined, 'Keep selectors private (#SELECTORS), not a public static property.');
});
test('two page objects stay independent', async () => {
  const p1 = fakePage();
  const p2 = fakePage();
  await new LoginPage(p1).login('a@b.test', 'x');
  assert.equal(p2.calls.length, 0, 'A second page object with another page helper must not be affected.');
});
