---
title: Debug, UI mode and headed runs
tags: --debug, --ui, --headed, inspector, PWDEBUG, page.pause
---
Purpose: choose the way to watch a test run.

| Command | What you get |
|---|---|
| `npx playwright test --headed` | A visible browser. Test runs at normal speed. |
| `npx playwright test --debug` | Inspector. Runs with one worker, no timeout, stops after first failure, headed. |
| `npx playwright test --debug=cli` | Debug mode for use from a terminal (mode `cli`). |
| `npx playwright test --ui` | UI mode: a window with the test list, a timeline and snapshots. |
| `npx playwright test --ui-port 8080` | UI mode served on that port. |
| `PWDEBUG=1 npx playwright test` | Same as `--debug`. |
| `await page.pause()` in code | Stops the test at that line and opens the Inspector. |

```bash
npx playwright test tests/login.spec.ts:12 --debug
```

In plain English: `--headed` lets you watch. `--debug` lets you step one line at a time. `--ui` lets you go back in time.

Common mistake: leaving `page.pause()` in saved code. In a headed or `--debug` run, the test stops at that line and waits for you. A headless run, such as most CI runs, ignores it. Remove it before you commit.

See lesson s14-inspector-codegen and lesson s14-logging-breakpoints.
