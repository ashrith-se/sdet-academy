---
title: Config and setup errors (describe use, no tests found, browser missing)
tags: error, config, test.use, browsers, install, no tests found
---
Purpose: fix errors that stop Playwright before or at the start of a run.

1. Setting a worker-level option inside `describe`. Real message (Playwright 1.63.0):

```text
Cannot use({ defaultBrowserType }) in a describe group, because it forces a new worker.
Make it top-level in the test file or put in the configuration file.
```
Options such as `defaultBrowserType` (and device settings that include it) need a new worker. Put them in a project in the config, or at the top of the file. Do not put them inside `test.describe`.

2. No tests found. Real message:

```text
Error: No tests found.
Make sure that arguments are regular expressions matching test files.
```
Check `testDir`, `testMatch` and the file name (`*.spec.ts` or `*.test.ts` by default). The argument you pass to `npx playwright test` is a filter on file paths.

3. Browser not installed. The message says the executable does not exist and tells you to run `npx playwright install`. The wording can differ slightly between versions. In this project, do not download browsers. The version of `@playwright/test` must match the browsers already on the computer. Ask before changing either.

4. Config does not load. Typical causes are a typo, a missing import, or a TypeScript error. Run `npx tsc --noEmit` and read the first error.

In plain English: these errors say the setup is wrong. The test code itself did not run yet.

Lessons: s06-config-and-discovery, s10-config-projects, s06-install-project-setup.
