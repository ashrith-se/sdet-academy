---
title: describe, skip, fixme, fail, slow and only
tags: test.skip, test.fixme, test.only, test.fail, test.slow, forbidOnly
---
Purpose: control which tests run and how, without deleting them.

| Call | Effect |
|---|---|
| `test.skip('name', fn)` | The test is listed but not run. |
| `test.skip(condition, 'reason')` | Inside a test or hook: skip when the condition is true. |
| `test.fixme('name', fn)` | The test is known to be broken. It is not run. |
| `test.fail()` | Inside a test: you expect it to fail. It is reported as a problem if it passes. |
| `test.slow()` | Triples the timeout of this test. |
| `test.only('name', fn)` | Run only this test in the run. |
| `test.describe.only(...)` | Run only this group. |
| `test.describe.configure({ mode: 'serial' })` | Tests in the group run in order, in one worker. |

```ts
test('mobile menu', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'This test is only for mobile');
  // ...
});

test.fixme('checkout total is wrong', async ({ page }) => {
  // Bug TICKET-12 is not fixed yet
});
```

In plain English: `skip` means "not for this case". `fixme` means "broken, fix it later".

Common mistake: leaving `test.only` in a saved file. Other tests then never run. Set `forbidOnly: !!process.env.CI` in the config, or run with `--forbid-only`, so the run fails.

See lesson s10-tags-annotations and lesson s10-structure-hooks.
