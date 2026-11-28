---
title: Shadow DOM locators
tags: shadow DOM, web component, open shadow root, CSS, XPath
---
Purpose: know what works inside a shadow root.

| Locator type | Goes into an open shadow root? |
|---|---|
| `getByRole`, `getByLabel`, `getByText`, `getByTestId` | Yes |
| CSS, such as `locator('like-badge button')` | Yes |
| XPath | No |
| `document.querySelector` inside `page.evaluate` | No |
| Closed shadow root | No locator can enter it |

```ts
const card = page.locator('contact-card');
await card.getByRole('button', { name: 'Greet' }).click();
```

Steps:
1. Find the host element, such as `contact-card`.
2. Search inside it with a role, label or text locator.

In plain English: a shadow root is a hidden room inside an element. Playwright can walk into open rooms by itself.

Common mistake: using XPath for a component, then thinking the element is missing. XPath cannot enter the shadow root.

For a closed root, ask the developers for a test id on the host, and test the component by what it does.

See lesson s08-advanced-shadow-svg-canvas and lesson s04-shadow-dom.
