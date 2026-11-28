---
title: Config per environment
tags: config, environments, baseURL, env variables
---
Purpose: run the same tests against local, test and other sites without editing test files.

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';

const env = process.env.TEST_ENV ?? 'local';
const urls: Record<string, string> = {
  local: 'http://127.0.0.1:4320',
  staging: 'https://staging.example.test',
};

if (!urls[env]) throw new Error(`Unknown TEST_ENV: ${env}`);

export default defineConfig({
  use: { baseURL: urls[env] },
});
```

Now `await page.goto('/login')` works in every environment.

Rules:
- URLs and settings go in config. Secrets go in environment variables and never in git.
- Fail early with a clear message when the name is unknown.
- Tests never contain a full URL.

When not to use it: one site only. A single `baseURL` is enough.

In plain English: change where the tests point with one setting, not by editing every test.

Lessons: s13-environments-secrets, s10-config-projects, p09-framework-structure-config.
