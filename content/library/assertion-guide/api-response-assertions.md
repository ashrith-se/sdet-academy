---
title: API response assertions
tags: toBeOK, status, json, request, APIResponse, schema
---
Purpose: check an API answer in a clear order: status, headers, then body.

```ts
const res = await request.get('/api/orders/7');

await expect(res).toBeOK();                       // status 200 to 299
expect(res.status()).toBe(200);                   // exact status
expect(res.headers()['content-type']).toContain('application/json');

const body = await res.json();
expect(body).toMatchObject({ id: 7, status: 'shipped' });
expect(body.items).toHaveLength(2);
```

| Check | Tool |
|---|---|
| Status is 2xx | `await expect(res).toBeOK()` |
| Exact status | `expect(res.status()).toBe(404)` |
| Header | `res.headers()['name']` (names are lower case) |
| Body fields | `expect(body).toMatchObject({ ... })` |
| List length | `expect(body.items).toHaveLength(2)` |
| Value that changes later | `await expect.poll(...)` |

Order to follow:
1. Status first. A wrong status often means the body is an error message.
2. Then the shape and the key fields.
3. Then the details that matter for the rule being tested.

In plain English: an API test checks the answer a server gives, with no browser page.

Common mistake: calling `res.json()` first. When the server sends an error page, it throws a confusing parse error before you see the status.

See lesson s18-api-assertions-validation and lesson s18-apirequestcontext.
