---
title: Test structure and hooks
tags: test, describe, beforeEach, afterEach, beforeAll, afterAll, test.step
---
Purpose: see the shape of a test file and when each hook runs.

```ts
import { test, expect } from '@playwright/test';

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login.html');
  });

  test('shows an error for a wrong password', async ({ page }) => {
    await test.step('fill the form', async () => {
      await page.getByLabel('Email').fill('ana@example.test');
    });
    await expect(page).toHaveURL(/login/);
  });
});
```

| Piece | What it does |
|---|---|
| `test('name', async ({ page }) => {})` | One test. It gets a fresh `page`. |
| `test.describe('group', () => {})` | Groups tests under one title. |
| `test.beforeEach` | Runs before every test in the group. |
| `test.afterEach` | Runs after every test, even a failed one. |
| `test.beforeAll` | Runs once for the group, in each worker. |
| `test.afterAll` | Runs once after the group, in each worker. |
| `test.step('name', fn)` | Names a part of a test in the report. |

In plain English: a hook is a helper that Playwright runs for you at a set time. `beforeEach` is for set-up that every test needs.

Common mistake: using `page` inside `beforeAll`. The `page` fixture is made for each test, so it is not available there. Use `beforeEach` instead.

See lesson s10-structure-hooks and lesson s06-first-test.
