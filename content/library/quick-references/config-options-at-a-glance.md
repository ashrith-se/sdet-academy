---
title: Config options at a glance
tags: playwright.config.ts, use, projects, retries, workers, webServer, baseURL
---
Purpose: find the common options in `playwright.config.ts` fast.

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4320',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
```

| Option | Meaning |
|---|---|
| `testDir` | Folder where test files live. |
| `timeout` | Time limit for one test (default 30 000 ms). |
| `expect.timeout` | Time limit for one `expect` (default 5 000 ms). |
| `fullyParallel` | Run tests inside one file in parallel too. |
| `forbidOnly` | Fail the run if `test.only` is found. |
| `retries` | How many times to repeat a failed test. |
| `workers` | How many tests run at the same time. |
| `reporter` | How results are shown. |
| `use` | Options for every test: `baseURL`, `trace`, `screenshot`, `headless`, `viewport`. |
| `projects` | Named sets of settings, for example one for each browser. |
| `webServer` | A command Playwright starts before the tests. |

In plain English: the config is the settings page for the whole test run.

Common mistake: putting `baseURL` at the top level. It belongs inside `use`.

See lesson s10-config-projects and lesson s06-config-and-discovery.
