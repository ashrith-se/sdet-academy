---
title: Count and visibility assertions
tags: toHaveCount, toBeVisible, toBeHidden, toBeAttached, toBeInViewport, empty list
---
Purpose: check how many elements there are and whether people can see them.

| Check | Passes when |
|---|---|
| `toBeVisible()` | The element exists and has a size, and is not hidden by style. |
| `toBeHidden()` | The element is not visible, or it does not exist. |
| `toBeAttached()` | The element is in the page, even if it is hidden. |
| `toBeInViewport()` | The element is inside the visible window area. |
| `toHaveCount(n)` | Exactly `n` elements match. |
| `toHaveCount(0)` | No element matches. |

```ts
await expect(page.getByRole('listitem')).toHaveCount(3);
await expect(page.getByText('No results')).toBeVisible();
await expect(page.getByRole('progressbar')).toBeHidden();   // spinner gone
await expect(page.getByTestId('hidden-token')).toBeAttached();
```

Notes:
- `toBeVisible` and `toBeHidden` both retry, so they wait for a spinner to appear or go.
- An element with `opacity: 0` still counts as visible. An element with `display: none` does not.
- To check that something is not there, `toHaveCount(0)` is clear.

In plain English: "visible" means a person could see it. "Attached" only means it is in the page code.

Common mistake: `expect(await loc.isVisible()).toBe(true)`. It reads once. Use `await expect(loc).toBeVisible()`.

See lesson s07-assertions-core and lesson s07-sync-autowaiting.
