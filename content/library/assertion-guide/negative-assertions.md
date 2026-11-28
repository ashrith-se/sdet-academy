---
title: Negative assertions
tags: not, toBeHidden, toHaveCount, absence, retry
---
Purpose: check that something is not there, and not be fooled.

`.not` flips a check. It also retries, until the flipped check passes.

```ts
await expect(page.getByText('Error')).not.toBeVisible();
await expect(page.getByRole('alert')).toHaveCount(0);
await expect(page.getByLabel('Terms')).not.toBeChecked();
await expect(page).not.toHaveURL(/login/);
```

| Goal | Better choice |
|---|---|
| Something is gone | `toBeHidden()` or `toHaveCount(0)` |
| Text is not there | `await expect(page.getByText('x')).toHaveCount(0)` |
| Box is not ticked | `not.toBeChecked()` |
| Field has a different value | `not.toHaveValue('x')` |

The trap: a negative check can pass too early. Right after a click, the error has not appeared yet, so "no error" is true for a moment.

Safer plan:
1. First check a positive sign that the page finished, such as a success message.
2. Then check that the error is absent.

In plain English: proving that something is missing needs a point in time when it should already be there.

Common mistake: checking `not.toBeVisible()` for an error on a page that did not load. The error is also not visible there, so the test passes for the wrong reason.

See lesson s07-assertions-core.
