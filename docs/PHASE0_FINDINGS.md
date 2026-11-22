# Phase 0 findings (verified on this machine)

- Node 24.22.1, npm 11.19.1 (public npm registry), Git 2.55. No pnpm/Docker.
- `@playwright/test` pinned to **1.63.0**: its browsers.json requests chromium 1243, firefox 1543,
  webkit 2359, all already in `%LOCALAPPDATA%\ms-playwright`. 1.65.1 (latest) would need chromium 1255 (not cached).
- `node:sqlite` works (no native build needed).
- Spike: a real Playwright test run via `node node_modules/@playwright/test/cli.js test` gave
  1 passed / 1 failed, exit code 1, JSON report parsed. Cold start took ~20 s, so the runner
  timeout must allow for that (plan: 60 s, to be tuned).
