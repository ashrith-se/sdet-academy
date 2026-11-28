---
title: Fixtures
tags: fixtures, test.extend, setup, teardown
---
Purpose: give each test the objects it needs, with setup before and cleanup after, without copy and paste.

```ts
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login-page';

export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage); // the test runs here
    // code after use() is cleanup
  },
});

export { expect } from '@playwright/test';
```

In a test: `test('shows an error', async ({ loginPage }) => { ... })`.

Good to know:
- Only the fixtures a test asks for are created.
- Cleanup after `use()` runs even when the test fails.
- Use `scope: 'worker'` only for costly setup that many tests can share.

When not to use it: a one-line setup used by one test. Write it inside the test.

In plain English: a fixture is a helper the test asks for by name. Playwright builds it before the test and cleans it up after.

Lessons: s11-fixtures-basics, s11-fixtures-practical, s11-fixtures-scope-options.
