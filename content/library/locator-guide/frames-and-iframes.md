---
title: Frames and iframes
tags: frameLocator, iframe, frame, contentFrame
---
Purpose: reach elements inside an `<iframe>`, a page inside the page.

A normal locator does not look inside an iframe. Go in with `frameLocator`.

```ts
const payment = page.frameLocator('#payment-frame');
await payment.getByLabel('Card number').fill('4242 4242 4242 4242');
await payment.getByRole('button', { name: 'Pay' }).click();
```

| Need | Use |
|---|---|
| Enter a frame from the main page | `page.frameLocator('css')` |
| Pick one frame out of many | `.first()`, `.last()`, `.nth(i)` on the frame locator |
| Turn an iframe element into a frame locator | `page.locator('iframe').contentFrame()` |
| Frame inside a frame | Chain: `page.frameLocator('#a').frameLocator('#b')` |
| Check the iframe element itself | `page.locator('#payment-frame')` |

Use only fake card numbers in tests, as above.

In plain English: tell Playwright which frame to look in, then use normal locators.

Common mistake: calling `page.getByRole('button', { name: 'Pay' })` for a button inside an iframe. It finds nothing and times out.

See lesson s08-frames-iframes and lesson s08-popup-iframe-context-workflow.
