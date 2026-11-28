---
title: Timeouts table
tags: timeout, actionTimeout, navigationTimeout, expect timeout, globalTimeout
---
Purpose: know which clock stops which part of a run.

| Timeout | Default | Set it with |
|---|---|---|
| Test | 30 000 ms | `timeout` in config, `test.setTimeout(ms)`, `test.slow()`, `--timeout` |
| `expect` check | 5 000 ms | `expect: { timeout }` in config, or `{ timeout }` on one check |
| Action (click, fill) | no limit of its own, so the test timeout applies | `use: { actionTimeout }` |
| Navigation (`goto`) | no limit of its own, so the test timeout applies | `use: { navigationTimeout }` |
| Whole run | no limit | `globalTimeout` in config, `--global-timeout` |
| `toPass` block | 0 (no limit of its own) | `toPass({ timeout })` |

```ts
test('big report', async ({ page }) => {
  test.setTimeout(60_000);
  await page.getByRole('button', { name: 'Load report' }).click({ timeout: 10_000 });
});
```

In plain English: each clock is separate. When a test times out, look at which clock ran out.

Common mistake: raising the test timeout to hide a slow page. Wait for the right state with a web-first check instead.

See lesson s10-parallel-retries-timeouts and lesson s07-sync-autowaiting.
