---
title: Text and value assertions
tags: toHaveText, toContainText, toHaveValue, toHaveValues, regex, ignoreCase, whitespace
---
Purpose: check words in the page and values in fields.

| Check | Matches |
|---|---|
| `toHaveText('Saved')` | The whole text of the element. Extra spaces are ignored. |
| `toHaveText(/saved/i)` | A regular expression. |
| `toContainText('Sav')` | A part of the text. |
| `toHaveText(['a', 'b'])` | A list of elements, one text each, in order. |
| `toContainText(['a', 'b'])` | A list where each text contains the given part. |
| `toHaveValue('ana')` | The value inside an input, textarea or select. |
| `toHaveValues(['red', 'blue'])` | The selected values of a multiple select. |
| `toHaveText('saved', { ignoreCase: true })` | Same, ignoring upper and lower case. |

```ts
await expect(page.getByRole('status')).toHaveText('Order placed');
await expect(page.getByLabel('Email')).toHaveValue('ana@example.test');
await expect(page.getByRole('alert')).toContainText('required');
```

Text versus value:
- Text is what is shown between tags. Use `toHaveText`.
- Value is what is typed in a field. Use `toHaveValue`. A field has no text.

In plain English: `toHaveText` wants all the words. `toContainText` wants some of them.

Common mistake: `toHaveText('Order')` when the element says "Order placed". The check fails because it needs the whole text. Use `toContainText` or the full text.

See lesson s07-assertions-core.
