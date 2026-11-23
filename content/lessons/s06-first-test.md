> **Mission:** By the end you can write a short test with `test`, `expect` and `page.goto`, group tests with `test.describe`, and read a failed result.

**Time:** about 18 minutes. **Needs:** `s06-config-and-discovery`.

## Hook

Priya wants her first automatic check: "Does the home page open, with the right title?" It is three lines of code. She is nervous, so she runs it and it passes. It is a small win. It is also the start of every test you will ever write.

## Code you will see

| You will see | It means |
|---|---|
| `import { test, expect } from '@playwright/test';` | brings in the two tools you need |
| `async ({ page }) => { ... }` | the body of a test. `page` is given to you |
| `await` | wait for this step to finish |
| `'text'` | text, always in quotes |
| `/shop\.html$/` | a pattern. This one means "ends with shop.html" |

## Concept 1: test and expect

A test is a name and a body.

```js
import { test, expect } from '@playwright/test';

test('home page has the right title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Practice App');
});
```

- `test('name', body)` defines one test. The name shows in the report.
- `page.goto('/')` opens the page. The address is added to the `baseURL` from the config.
- `expect(page).toHaveTitle('Practice App')` is a check. If the title is different, the test fails.

Expected output when it passes:

```text
Running 1 test using 1 worker
  ok  1 [chromium] > first.spec.js:3:5 > home page has the right title (0.6s)
  1 passed (1.4s)
```

The word `await` makes the test wait for each step. Without it, the next step can start too early.

> **Common mistake:** forgetting `await`. The test then races ahead and fails at random.

In plain English: `test` makes a test, `expect` checks something, and `await` waits for each step.

{{check:s06-first-test-quiz:q1}}

{{check:s06-first-test-quiz:q3}}

## Concept 2: navigation with page.goto

`page.goto(url)` opens an address. You can also click a link, and the page changes. Then you check the new address with `toHaveURL`.

```js
await page.goto('/');
await page.getByRole('link', { name: 'Shop' }).click();
await expect(page).toHaveURL(/shop\.html$/);
```

The part between the slashes is a pattern. `$` means "the end of the address".

In plain English: `goto` opens a page. After a click, check the URL or the title to prove you arrived.

{{check:s06-first-test-quiz:q2}}

## Concept 3: test.describe and fixtures

`test.describe` puts tests in a named group. The group name shows before the test name in the report.

```js
test.describe('practice app pages', () => {
  test('home page ...', async ({ page }) => { /* ... */ });
  test('shop link ...', async ({ page }) => { /* ... */ });
});
```

Look at `{ page }` in each test. It is a **fixture**. A fixture is something Playwright makes for you before the test and removes after it. `page` is a fresh browser tab. You do not create it.

In plain English: describe groups tests. A fixture is a ready-made helper that Playwright gives to each test.

{{check:s06-first-test-quiz:q4}}

{{check:s06-first-test-quiz:q5}}

## Quick win

Finish a first test with two small tests inside one group. You change one word. This is a real browser run, so it takes about 20 seconds.

{{exercise:s06-first-test-guided}}

## Debug mission

One test passes and one fails. Read the output, find the line, and fix it.

{{exercise:s06-first-test-debug}}

When a test fails, read from the top. First the test name. Then the line of code. Then `Expected` and `Received`. Often the page is right and the test has a wrong value.

{{check:s06-first-test-quiz:q6}}

## Mini boss

Read the outline of a test file and answer four questions. No browser run is needed for this one.

{{exercise:s06-first-test-boss}}

> **Interview connection:** "Walk me through a minimal Playwright test." A good answer names the import, the `test` function, the `page` fixture, `goto`, one `expect`, and says why `await` matters.

## What you just unlocked

You can write, group and read a first test. Next you will learn what a browser, a context and a page are, and why tests stay apart.
