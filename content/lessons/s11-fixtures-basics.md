> **Mission:** By the end you can ask for a built-in fixture, write a custom fixture with setup and cleanup, and explain why fixtures are better than copied hooks.

**Time:** about 20 minutes. **Needs:** `s10-structure-hooks`.

## Hook

You already know `beforeEach`. It runs for every test in a group, even for tests that do not need it. Now you have a sign-in step that only half of the tests need, and cleanup that must happen even when a test fails. Hooks get messy fast.

Playwright has a better tool. You have used it already, without knowing its name: `{ page }`.

## Code you will see

| You see | It means |
|---|---|
| `async ({ page, request }) => { ... }` | a test that asks for two fixtures by name |
| `base.extend({ ... })` | makes a new `test` that has more fixtures |
| `await use(value)` | "here is the value, run the test now" |
| `{ ... }` with a name inside, like `{ page }` | take the item with that name from an object |

## Concept 1: a fixture is a helper that Playwright builds for you

Look at this test:

```js
test('the API finds a product', async ({ request }) => {
  const res = await request.get('/api/products?q=Mug');
  // ...
});
```

The test wrote `{ request }`. Playwright saw the name, built a fresh `request` helper, gave it to the test, and cleaned it up later. That helper is a **fixture**: something Playwright prepares for a test, and tidies up after it.

The built-in fixtures you meet most:

| Name | What you get |
|---|---|
| `page` | a fresh browser page |
| `context` | a fresh browser profile (cookies and storage) |
| `browser` | the browser program |
| `request` | a helper that sends web requests, with no page |
| `baseURL` | the base address from the config |
| `browserName` | `'chromium'`, `'firefox'` or `'webkit'` |

A fixture is made only when a test asks for it. A test that does not ask for `page` never opens a page.

> **Analogy:** a restaurant kitchen. You tell the waiter what you want, and the kitchen prepares it and clears the table afterwards. You never see the dishwashing.

In plain English: write the name of a fixture in the curly braces, and Playwright hands it to you.

{{check:s11-fixtures-basics-quiz:q1}}

{{exercise:s11-fixtures-basics-request}}

## Concept 2: write your own fixture with extend

You can make your own fixtures. You do it with `base.extend`:

```js
import { test as base, expect } from '@playwright/test';

const test = base.extend({
  loginPage: async ({ page }, use) => {
    await page.goto('/login.html');   // setup
    await use(page);                  // hand the page to the test
  },
});

test('login page has a button', async ({ loginPage }) => {
  await expect(loginPage.getByRole('button', { name: 'Login' })).toBeVisible();
});
```

Read it in three steps:

1. The fixture runs its **setup** (the lines before `use`).
2. `await use(page)` hands the value to the test. The test runs now.
3. After the test, Playwright runs the lines after `use`. This is the **teardown**.

The name `base` is the plain `test` from Playwright. `extend` gives you a new `test` that knows your fixture. Use your new `test` in this file, or export it and import it from other files.

> **Common mistake:** forgetting `await use(...)`. Playwright then says `use() was not called in fixture`. Your debug mission is this.

In plain English: a fixture is set up, handed over with `use`, and then cleaned up.

{{check:s11-fixtures-basics-quiz:q2}}

## Debug mission

Both tests fail before any step. The error names the fixture. Find what is missing.

{{exercise:s11-fixtures-basics-use-debug}}

The cause: the fixture never called `use`. So the test never got its page.

## Concept 3: teardown always runs

Teardown is the code after `use`. It runs after the test. It runs even when the test fails. That is its great strength.

```js
session: async ({ request }, use) => {
  const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const { token } = await res.json();
  await use(token);                                   // the test runs here
  await request.post('/api/logout', { headers: { Authorization: 'Bearer ' + token } });
},
```

With a hook, you would put the sign-in in `beforeEach` and the sign-out in `afterEach`. They sit far apart, and they apply to every test. In a fixture, the setup and the cleanup sit side by side. Only the tests that ask for `session` get a session.

A test can ask for several fixtures. Playwright sets them up, and tears them down in the reverse order.

In plain English: put the cleanup right after `use`, and it runs every time.

{{check:s11-fixtures-basics-quiz:q3}}

## Mini boss

Add the teardown to a session fixture. The next test checks that the session was really closed.

{{exercise:s11-fixtures-basics-teardown-boss}}

## Check yourself

{{check:s11-fixtures-basics-quiz:q4}}

> **Interview connection:** "What is a fixture, and how is it different from beforeEach?" A good answer has four points. A fixture is built only when a test asks for it. It can hand a value to the test. It keeps setup and cleanup together. Tests can combine fixtures. A hook runs for every test in its group and cannot return a value.

## What you just unlocked

You can use built-in fixtures, write your own, and add cleanup. Next you learn how long a fixture lives (scope), how fixtures use each other, and how to set options.
