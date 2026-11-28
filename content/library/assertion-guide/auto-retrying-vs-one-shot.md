---
title: Auto-retrying and one-shot assertions
tags: retry, web-first, toBe, toEqual, generic assertions, flaky
---
Purpose: know which `expect` waits and which one reads only once.

| Kind | Examples | Waits? |
|---|---|---|
| Web-first (on a locator, page or response) | `toBeVisible`, `toHaveText`, `toHaveCount`, `toHaveURL` | Yes, up to the expect timeout |
| One-shot (on a plain value) | `toBe`, `toEqual`, `toContain`, `toBeGreaterThan`, `toMatch` | No |
| Poll (on a function) | `expect.poll(fn).toBe(x)` | Yes, calls `fn` again |

```ts
// Waits and passes when the table is ready
await expect(rows).toHaveCount(3);

// Reads once. Fails if the table is not ready yet.
expect(await rows.count()).toBe(3);

// Waits for a value from code
await expect.poll(() => rows.count()).toBe(3);
```

Rules:
- If the value comes from a locator, use a web-first check.
- If the value comes from a function call that changes over time, use `expect.poll`.
- One-shot checks are fine for values that do not change, such as a returned object.

In plain English: a web-first check is like watching the screen. A one-shot check is like taking one photo.

Common mistake: `expect(await page.locator('h1').textContent()).toBe('Hi')`. Use `await expect(page.locator('h1')).toHaveText('Hi')`.

See lesson s07-assertions-retry-soft and lesson s07-sync-autowaiting.
