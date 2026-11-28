---
title: API helper
tags: API, request, setup, speed
---
Purpose: set up or check data through the API, so UI tests are faster and less fragile.

```ts
import { type APIRequestContext } from '@playwright/test';

export class ShopApi {
  constructor(private readonly request: APIRequestContext) {}

  async createOrder(items: string[]) {
    const res = await this.request.post('/api/orders', { data: { items } });
    if (!res.ok()) throw new Error(`createOrder failed: ${res.status()}`);
    return res.json();
  }
}
```

Get the context from the `request` fixture. Throw a clear error when setup fails, so the report points at setup and not at the screen.

Use it for: creating records, cleaning up, and reading state to compare with the screen.

When not to use it: for the thing you are testing. If the test is about the checkout screen, do the checkout on the screen.

In plain English: the API is a back door for getting ready. Use it to prepare, then test the front door.

Lessons: s18-apirequestcontext, s18-api-ui-integration, p09-framework-fixtures-pom-api.
