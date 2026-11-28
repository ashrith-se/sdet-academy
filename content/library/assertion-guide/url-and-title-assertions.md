---
title: toHaveURL and toHaveTitle
tags: toHaveURL, toHaveTitle, navigation, regex, baseURL
---
Purpose: check that the page moved to the right address, and has the right title.

```ts
await page.getByRole('link', { name: 'Orders' }).click();
await expect(page).toHaveURL('/orders.html');       // joined with baseURL
await expect(page).toHaveURL(/orders/);             // part of the address
await expect(page).toHaveTitle('Orders');
await expect(page).toHaveTitle(/orders/i);
```

| Need | Use |
|---|---|
| Exact address | `toHaveURL('http://127.0.0.1:4320/orders.html')` or a path when `baseURL` is set |
| Part of the address | `toHaveURL(/orders/)` |
| Address ignoring case | `toHaveURL('...', { ignoreCase: true })` |
| Exact title | `toHaveTitle('Orders')` |
| Part of the title | `toHaveTitle(/Orders/)` |

Both checks retry. So they work right after a click that starts a page change.

In plain English: the address bar and the tab name are part of what the user sees. Check them after a move.

Common mistake: `expect(page.url()).toBe(...)` straight after a click. `page.url()` reads once and may still show the old address.

Common mistake: an exact address that includes a query string such as `?id=7`. Use a regular expression when only the path matters.

See lesson s07-assertions-core.
