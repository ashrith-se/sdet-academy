> **Mission:** By the end you can check that a Playwright tool exists before you use it. You can mock the statuses 401, 403, 404 and 409 and check the exact text on the page. You can test page 2 of 3 of a list.

**Time:** about 18 minutes. **Needs:** `s19-mock-scenarios`. **Practice pages:** `/net-products.html` and `/net-checkout.html` of the practice app.

## Hook

The shop page shows `Error 500: Could not load products.` and your test checks it. Last week a user without rights got a different failure. The page said `Error 403`. Nobody tested it. A status code is only a number, but each number is a different story for the user. In this lesson you test four more stories and one more page.

## Code you will see

| Code | Plain meaning |
|---|---|
| `typeof page.route` | the kind of thing `page.route` is. `'function'` means it exists |
| `route.fulfill({ status: 403, json: {...} })` | answer with a status and a JSON body |
| `new URL(route.request().url()).searchParams.get('page')` | read the `page` value from the request address |
| `getByRole('alert')` | the red error banner of the page |
| `getByTestId('checkout-error')` | the error text of the checkout page |

## Concept 1: Check that a tool really exists

Lessons say things like "`page.route` exists in Playwright 1.63.0". You do not need to believe a lesson. You can check it in two ways.

**Way 1: ask the object.** A method is a property of type `function`. JavaScript tells you the type with `typeof`:

```js
console.log(typeof page.route);        // function
console.log(typeof page.routeFromHAR); // function
console.log(typeof page.fly);          // undefined
```

Expected output: `function`, `function` and `undefined`. The word `undefined` means the page has no such tool. `fly` is made up.

**Way 2: look in the typings.** The file `node_modules/playwright-core/types/types.d.ts` lists every tool of the installed version. Search it for `route(url`. The command `npx playwright --version` prints the version, here `Version 1.63.0`.

Use `typeof` before you copy a snippet from the internet. A snippet for a newer version may call a tool that your version does not have.

> **Analogy:** A tool box has a label for each tool. `typeof` opens the box and looks. The typings file is the printed list on the lid.

{{exercise:s19-mock-more-statuses-has-method-quick}}

{{check:s19-mock-more-statuses-quiz:q1}}

In plain English: `typeof thing.name === 'function'` proves that the tool exists in your version.

## Concept 2: 403, 404 and 409 with the page text

A **status code** is a number in the answer of a server. Three of them are common in tests.

| Status | Meaning | Example |
|---|---|---|
| 403 | You are signed in, but you may not do this | a normal user opens an admin list |
| 404 | The server has nothing at this address | the list was removed |
| 409 | Your request clashes with what exists | an order that was already placed |

On the products page, every status that is not 401, not 429 and not a success shows the same shape of text: `Error` plus the number. Mock a 403:

```js
await page.route('**/api/lab/net/products*', (route) =>
  route.fulfill({ status: 403, json: { error: 'Forbidden' } }),
);
await page.goto('/net-products.html');
await expect(page.getByRole('alert')).toHaveText('Error 403: Could not load products.');
await expect(page.getByTestId('retry-button')).toBeVisible();
```

Expected result: the test passes. The page shows `Error 403: Could not load products.` and a **Retry** button. A 404 gives `Error 404: Could not load products.` in the same way.

A 409 belongs to a write, such as an order. The checkout page shows one text for any status it does not know. Mock a 409 on the orders call:

```js
await page.route('**/api/lab/net/orders', (route) =>
  route.fulfill({ status: 409, json: { error: 'Order already exists' } }),
);
await page.goto('/net-checkout.html');
await page.getByLabel('Your name').fill('Sam');
await page.getByTestId('place-order').click();
await expect(page.getByTestId('checkout-error')).toHaveText('Order failed. Please try again later.');
```

Expected result: the page shows `Order failed. Please try again later.`

Check the exact text. This page does not give 403, 404 and 409 their own sentences. A test records that fact. If a developer adds a better sentence later, the test fails and someone decides if that is fine.

> **Analogy:** A shop assistant has one sentence for every problem he does not know: "Sorry, it did not work." A test checks which sentence the user hears.

> **Common mistake:** a glob that does not match the address of the call. Then the real server answers, the page works, and your mock never ran. Print the real address in the Network panel and copy its path.

{{check:s19-mock-more-statuses-quiz:q2}}

{{check:s19-mock-more-statuses-quiz:q3}}

In plain English: each status needs its own mock and its own check of the page text.

## Debug mission

A test mocks a 404 and expects the error banner. It fails after five seconds, and the page shows the normal product list. The page itself is fine. Find out why the mock did not catch the call.

{{exercise:s19-mock-more-statuses-glob-debug}}

The cause: the glob `**/api/products*` does not match the address `/api/lab/net/products`. The mock never ran. The real server answered. The fix is a glob that matches the real path.

## Concept 3: 401 and page 2 of 3

**Unauthorised.** Status 401 means: the server does not know who you are. The products page shows a message that tells the user to sign in:

```js
await page.route('**/api/lab/net/products*', (route) =>
  route.fulfill({ status: 401, json: { error: 'Unauthorized' } }),
);
await page.goto('/net-products.html');
await expect(page.getByRole('alert')).toHaveText('You are not signed in. Please sign in and try again.');
```

Expected result: the test passes. This text is different from the 403 text, because 401 and 403 are different stories. 401 says "log in". 403 says "you may not".

**Page 2 of 3.** The products page has 12 products on 3 pages. A mock can answer for any page. Read the `page` from the address and send it back. Then the page shows what you sent:

```js
await page.route('**/api/lab/net/products*', (route) => {
  const asked = Number(new URL(route.request().url()).searchParams.get('page') ?? '1');
  return route.fulfill({
    json: { items: [{ id: asked, name: `Item on page ${asked}`, price: 1 }], page: asked, pages: 3, total: 3, q: '' },
  });
});
await page.goto('/net-products.html');
await expect(page.getByTestId('page-indicator')).toHaveText('Page 1 of 3');
await page.getByTestId('next-button').click();
await expect(page.getByTestId('page-indicator')).toHaveText('Page 2 of 3');
```

Expected result: after the click the page says `Page 2 of 3` and the item says `Item on page 2 - $1`. The mock answers with the page that the request asked for. A page with a bug that asks for page 3 gets `Page 3 of 3`, and the test fails. That is how the test finds the bug.

> **Analogy:** The mock is a librarian who hands over exactly the page you ask for. If you ask for the wrong page, you see the wrong page, and you know the reader made a mistake.

> **Common mistake:** a mock that always answers `page: 2`. The page then shows `Page 2 of 3` for any click, and a wrong request is never found.

{{check:s19-mock-more-statuses-quiz:q4}}

In plain English: 401 and 403 show different text. A mock that echoes the asked page finds a wrong page request.

## Boss challenge

Write the checks for three tests: 401 on the products page, 409 on the checkout page, and the click on Next. One test must fail on the planted bug that asks for the wrong page.

{{exercise:s19-mock-more-statuses-three-boss}}

## Check yourself

The end quiz has five questions.

{{check:s19-mock-more-statuses-quiz:q5}}

> **Interview connection:** "How do you test how the page behaves for 401, 403 and 404?" A good answer says: mock each status with `route.fulfill`, then check the exact text and the Retry button. It also says that 401 means "log in" and 403 means "not allowed". Add that you check that the mock really ran, for example with the real server counter or by watching the request.

## What you just unlocked

You can create more bad days of a page and check what the user reads. You can also prove that a tool exists before you use it. Next you will save network calls in a HAR file and replay them.
