---
title: Component object
tags: component, POM, composition, reuse
---
Purpose: wrap a part of the screen that appears on many pages, such as a header, a table or a dialog.

```ts
import { type Locator, type Page } from '@playwright/test';

export class CartBadge {
  constructor(private readonly root: Locator) {}

  async count() {
    return Number(await this.root.textContent());
  }
}

export class ShopPage {
  readonly cart: CartBadge;

  constructor(private readonly page: Page) {
    this.cart = new CartBadge(page.getByTestId('cart-count'));
  }
}
```

The component receives one root locator. Every locator inside it starts from that root. This also helps when two parts of a page look the same, because each component only searches inside its own root.

When not to use it: a part used on one page only. Keep it inside that page object.

In plain English: a component object is a page object for a piece of a page. You give it the piece, and it never looks outside it.

Lessons: s12-components-composition.
