---
title: Web-first assertions table
tags: expect, toBeVisible, toHaveText, toHaveValue, toBeChecked, toBeEnabled, toHaveAttribute
---
Purpose: pick the right assertion for what you want to check. All of these retry until they pass or time out (default 5 seconds).

| You want to check | Assertion |
|---|---|
| Element is shown | `await expect(loc).toBeVisible()` |
| Element is not shown | `await expect(loc).toBeHidden()` |
| Element exists in the page (shown or not) | `await expect(loc).toBeAttached()` |
| Full text matches | `await expect(loc).toHaveText('Saved')` |
| Text contains a part | `await expect(loc).toContainText('Sav')` |
| Input value | `await expect(loc).toHaveValue('ana@example.test')` |
| Many items, in order | `await expect(items).toHaveText(['a', 'b'])` |
| Number of matches | `await expect(items).toHaveCount(3)` |
| Checkbox state | `await expect(loc).toBeChecked()` |
| Button can be used | `await expect(loc).toBeEnabled()` |
| Button cannot be used | `await expect(loc).toBeDisabled()` |
| Field can be typed in | `await expect(loc).toBeEditable()` |
| Input is empty | `await expect(loc).toBeEmpty()` |
| Element has focus | `await expect(loc).toBeFocused()` |
| An attribute | `await expect(loc).toHaveAttribute('href', '/cart')` |
| A class name | `await expect(loc).toHaveClass(/active/)` |
| A style value | `await expect(loc).toHaveCSS('display', 'flex')` |
| Accessible name | `await expect(loc).toHaveAccessibleName('Save')` |
| Page address | `await expect(page).toHaveURL(/orders/)` |
| Page title | `await expect(page).toHaveTitle('Orders')` |
| API response is 2xx | `await expect(response).toBeOK()` |

In plain English: these checks keep looking at the page until the answer is right, so you do not add waits.

Common mistake: forgetting `await`. The check then never runs to the end, and the test can pass when it should fail.

See lesson s07-assertions-core and lesson s07-assertions-retry-soft.
