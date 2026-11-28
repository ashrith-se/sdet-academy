---
title: Retry and quarantine policy
tags: retries, flaky, quarantine, CI, tags
---
Purpose: handle unstable tests in a visible way, so they do not hide real defects.

Config:

```ts
export default defineConfig({
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
});
```

A test that fails first and then passes on retry is reported as "flaky". Read that list. Do not ignore it.

A simple quarantine:
1. Tag the test: `test('checkout', { tag: '@quarantine' }, async ({ page }) => { ... })`.
2. Keep it out of the blocking run: `npx playwright test --grep-invert @quarantine`.
3. Run it on its own, with an owner and a due date.
4. Fix it or delete it. Do not leave it for months.

When not to use it: do not use retries to hide a timing bug you can fix. Do not quarantine a test that found a real defect.

In plain English: a retry gives a test a second chance. Quarantine moves a shaky test aside, but someone must still fix it.

Lessons: s10-parallel-retries-timeouts, s10-tags-annotations, s14-flaky-diagnosis, s16-gha-flaky-secrets.
