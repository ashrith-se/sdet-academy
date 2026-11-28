---
title: Filtering and chaining locators
tags: filter, hasText, has, hasNot, and, or, nth, first, last, chaining
---
Purpose: narrow a locator step by step until it matches one element.

| Tool | Meaning |
|---|---|
| `a.getByRole(...)` | Search inside `a` only (chaining). |
| `a.filter({ hasText: 'Ana' })` | Keep matches that contain this text. |
| `a.filter({ hasNotText: 'Sold out' })` | Keep matches that do not contain this text. |
| `a.filter({ has: b })` | Keep matches that contain element `b`. |
| `a.filter({ hasNot: b })` | Keep matches that do not contain `b`. |
| `a.filter({ visible: true })` | Keep only visible matches. |
| `a.and(b)` | Match only elements that match both. |
| `a.or(b)` | Match elements that match either one. |
| `a.first()`, `a.last()`, `a.nth(2)` | Pick by position. `nth` starts at 0. |

```ts
const row = page.getByRole('listitem').filter({ hasText: 'Blue mug' });
await row.getByRole('button', { name: 'Add to cart' }).click();
```

In plain English: first find the box, then find the thing inside the box.

Common mistake: using `.nth(3)` when the order may change. Filter by text instead.

Use `.first()` only when any match is fine. It hides the strictness error, so it can hide a real problem.

See lesson s07-chaining-filtering.
