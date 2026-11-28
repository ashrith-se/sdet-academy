---
title: Soft assertions and custom messages
tags: expect.soft, soft, message, expect.configure, custom message
---
Purpose: collect many failures in one run, and make failures easy to read.

## Soft assertions
A normal failed `expect` stops the test. A soft one records the failure and goes on. The test is still marked failed at the end.

```ts
await expect.soft(page.getByTestId('name')).toHaveText('Ana Test');
await expect.soft(page.getByTestId('plan')).toHaveText('Basic');
await expect.soft(page.getByTestId('status')).toHaveText('Active');
// If one fails, the others still run and are all reported.
```

Use soft checks when you check many separate facts on one screen, such as a profile page.

Do not use them when later steps need the earlier check to be true. For example, check the page loaded with a normal `expect` first.

## Custom messages
Give a message as the second argument. It shows in the failure text.

```ts
await expect(page.getByTestId('total'), 'cart total after coupon').toHaveText('$18.00');
await expect.poll(() => getStatus(), { message: 'order status' }).toBe('shipped');
```

Make a soft version for a whole block:

```ts
const softly = expect.configure({ soft: true });
await softly(page.getByTestId('plan')).toHaveText('Basic');
```

In plain English: a soft check says "note this problem, keep going". A message says what the check was for.

Common mistake: a message that repeats the check, such as "text is Basic". Say why it matters: "plan shown after signup".

See lesson s07-assertions-retry-soft.
