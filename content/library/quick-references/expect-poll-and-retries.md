---
title: expect.poll, toPass and retrying checks
tags: expect.poll, toPass, retry, polling, eventual consistency
---
Purpose: wait for a value that is not a locator, without fixed sleeps.

| Tool | Use it for |
|---|---|
| `await expect(locator).toHaveText(...)` | Page content. It retries by itself. |
| `await expect.poll(() => fn()).toBe(x)` | A value from code, such as an API call. It calls `fn` again until the value matches. |
| `await expect(async () => { ... }).toPass()` | A block of several steps that you want to retry together. |

```ts
await expect.poll(async () => {
  const res = await request.get('/api/orders/7');
  return (await res.json()).status;
}, { message: 'order should be shipped', timeout: 10_000 }).toBe('shipped');

await expect(async () => {
  const res = await request.get('/api/orders/7');
  expect(res.status()).toBe(200);
}).toPass({ timeout: 10_000, intervals: [500, 1000] });
```

Facts:
- `expect.poll` takes the options `message`, `timeout` and `intervals`.
- `toPass` takes `timeout` and `intervals`. It does not use the normal `expect` timeout by default.

In plain English: poll means "ask again and again until the answer is right or time runs out".

Common mistake: `expect(await x()).toBe(1)`. That asks once. Use `expect.poll(x)` instead.

See lesson s07-assertions-retry-soft and lesson s07-sync-explicit-waits.
