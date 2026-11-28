> **Mission:** By the end you can build fixtures for a signed-in user, an API helper and test data. You can combine them with care. You can describe a tidy suite that is safe to run in parallel.

**Time:** about 20 minutes. **Needs:** `s11-fixtures-scope-options` and `s10-global-setup-testinfo`.

## Hook

A team has 80 tests. 60 of them start by signing in through the login form. Each sign-in takes three seconds. That is three minutes of waiting, just to reach the page the test cares about. And a login bug breaks all 60 tests at once.

Fixtures fix both problems.

## Code you will see

| You see | It means |
|---|---|
| `request.post('/api/login', { data: {...} })` | sign in with the API, no browser page |
| `headers: authHeaders` | send the sign-in proof with a request |
| `page.context().addCookies([...])` | give the browser a cookie |
| `export const test = base.extend({...})` | share your fixtures with other files |

## Concept 1: three useful kinds of fixture

**1. A signed-in user.** Sign in with the API, which is fast. Then give the browser the session cookie. The page starts signed in:

```js
signedInPage: async ({ page, baseURL, sessionToken }, use) => {
  await page.context().addCookies([{ name: 'session', value: sessionToken, url: baseURL }]);
  await use(page);
},
```

**2. An API helper.** A small object with the headers or the calls tests keep repeating, such as `authHeaders`.

**3. Test data.** A fixture that makes what the test needs (a cart with one item, an order) and removes it afterwards.

```diagram
 test asks for: signedInPage
        |
        +--> sessionToken --> request (built in)
 result: the page opens already signed in, with no login form
```

Still test the real login form in one or two tests. All other tests may skip it.

> **Analogy:** a hotel key card. You sign in once at the desk. After that, the card opens every door, and you never queue again.

In plain English: use the API for the boring setup, and keep the browser for what you really test.

{{check:s11-fixtures-practical-quiz:q1}}

{{exercise:s11-fixtures-practical-signed-in-page}}

## Concept 2: combine fixtures, but keep them simple

Fixtures can build on each other. This is **composition**. Here a cart fixture should use the sign-in fixture:

```js
cartWithItem: async ({ request, authHeaders }, use) => {
  await request.post('/api/cart', { headers: authHeaders, data: { productId: 5, qty: 1 } });
  await use('Assertion Mug');
},
```

A fixture must not sign in a second time. If it does, the cart belongs to a different session than the test reads.

Be careful with too much abstraction. Follow these rules:

- One job per fixture. Name it after the result: `placedOrder`, not `setupEverything`.
- Make a fixture only when two or more tests need it. One test can keep its own lines.
- Keep the fixture short. If a reader must open three files to understand a test, you went too far.
- Never hide the check in a fixture. The fixture sets things up. The test checks the result.

> **Common mistake:** a giant fixture that signs in, makes data, opens pages and also checks things. Nobody knows what it does, and every test pays for all of it.

In plain English: small fixtures, one job each, and the test keeps the checks.

{{check:s11-fixtures-practical-quiz:q2}}

## Debug mission

The cart is empty, but the fixture added a product. Count how many times the code signs in.

{{exercise:s11-fixtures-practical-cart-debug}}

The cause: the second fixture signed in on its own. Each sign-in is a new session with its own cart. The fix was to ask for `authHeaders` and reuse it.

## Concept 3: the finished suite

Here is a tidy suite. Fixtures live in one file. Every spec imports `test` from it:

```diagram
 tests/
   fixtures.js        <- base.extend({ sessionToken, authHeaders, ... })
   login.spec.js      <- import { test, expect } from './fixtures.js'
   cart.spec.js
   orders.spec.js
 playwright.config.js <- projects, workers, retries, reporter
```

In `fixtures.js` you write `export const test = base.extend({ ... });` and `export { expect } from '@playwright/test';`.

Now connect the earlier lessons:

- **Projects:** run the same tests on desktop and on a phone.
- **Parallelism:** turn on `fullyParallel`. This is safe when each test makes its own data and finds it by `id`.
- **Retries:** zero on your computer, one or two on CI. Read the flaky list.
- **Tags:** run `@smoke` on every commit, and the rest each night.

The academy runs your spec with one worker and its own config. So you cannot watch a parallel run here. But the tests you wrote are safe for it, and the real project works the same way.

In plain English: fixtures in one file, small and clear, so tests can run on many workers and projects.

{{check:s11-fixtures-practical-quiz:q3}}

## Concept 4: run a fixture suite in parallel

Playwright runs test files at the same time in separate **workers**. A worker is one process that runs tests one after the other. You choose how many in the config:

```js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  fullyParallel: true,   // tests inside one file may run on different workers
  workers: 2,            // at most two workers at the same time
});
```

Your fixtures decide how the work is shared. A test fixture is built again for every test. A worker fixture is built one time for each worker. Here is a small example. It uses `workerInfo.workerIndex`, which is the number of the worker.

```js
const test = base.extend({
  shopName: [async ({}, use, workerInfo) => {
    console.log('worker fixture start, worker ' + workerInfo.workerIndex);
    await use('Practice Shop');
  }, { scope: 'worker' }],
  cart: async ({ shopName }, use, testInfo) => {
    console.log('test fixture for: ' + testInfo.title);
    await use([]);
  },
});
```

We ran four tests with `workers: 2`. The worker line printed two times, one time for each worker. The test line printed four times, one time for each test. The order of the lines can change from run to run, because the workers run at the same time.

A worker fixture cannot use a test fixture. We made one on purpose. Playwright stopped before any test ran, with this message:

```
worker fixture "shopName" cannot depend on a test fixture "cart" defined in bad.spec.js:2:19.
```

The reason is time. A worker fixture lives for many tests. A test fixture lives for one test. The long one cannot lean on the short one.

Which scope is right? Use the worker scope for things that are safe to share and slow to build, such as a read-only setting. Use the test scope for anything a test changes, such as a cart. A shared cart would break parallel runs, because two tests would change the same cart.

> **Common mistake:** making a cart or an order a worker fixture to save time. Two tests on one worker then see each other's data, and the order of the tests starts to matter.

In plain English: test fixtures are fresh for every test and are safe in parallel. Worker fixtures are shared on one worker, so they must only hold things that tests do not change.

{{check:s11-fixtures-practical-quiz:q6}}

## Mini boss

Finish a fixture that turns a cart into an order. Three tests start from it.

{{exercise:s11-fixtures-practical-order-boss}}

## Check yourself

{{check:s11-fixtures-practical-quiz:q4}}

> **Interview connection:** "How do you handle login in a large suite?" A good answer signs in once with the API in a fixture, and gives the browser the cookie or the storage state. It tests the real login form in a few tests only. It also says that fixtures should stay small and that tests must not depend on each other.

## What you just unlocked

You can build practical fixtures and keep them tidy. You have now met the test runner and fixtures. You can build a suite that is tidy and safe to run in parallel.
