> **Mission:** By the end you can build one small suite with a UI test, an API test and a network-mock test. It sets up its own data, cleans up after itself, and catches planted defects.

**Time:** about 30 minutes. **Needs:** `p10-capstone-requirements-strategy`, `s19-mock-scenarios` and `p03-ecommerce-cart-checkout`.

## Hook

Your plan from part 1 says: test the checkout total at two levels, test the address rules, and test what the page does when the server fails. Now you write the tests. A friend asks, "Do I need three files?" In the academy the answer is simple: one file. The runner runs ONE learner file for each exercise. So the three tests live together in `capstone-suite.spec.js` (or `.ts`).

## Code you will see

| You will see | It means |
|---|---|
| `await` | wait until this step is finished |
| `page.request.post(...)` | send an API request that shares the cookies of the page |
| `page.route(url, handler)` | catch requests to a URL and answer them yourself |
| `route.fulfill({ status: 500 })` | answer the request with status 500 |
| `test.afterEach(...)` | code that runs after every test |
| `// 👉 YOUR TURN` | the place where you write |

## Concept 1: data set-up and clean-up with the API

Example first. A UI test must show the checkout page with 2 posters in the cart. There are two ways to get there.

Way 1: click the login page, find the poster, click Add twice, click Cart, click Checkout. That is six steps. A change in any page breaks the test.

Way 2: the API does it in two calls.

```js
const login = await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
const { token } = await login.json();
await page.request.post('/api/cart', { headers: { authorization: `Bearer ${token}` }, data: { productId: 1, qty: 2 } });
await page.goto('/shop/checkout.html');
```

`page.request` shares its cookies with the page. So after the API login, the page is signed in. You see "Signed in as user@example.test" at the top of the page.

**Set-up** makes the data the test needs. **Clean-up** removes what the test left behind. Without clean-up one test can break the next one: the history would show two orders, not one.

In this academy the clean-up is `POST /__reset`. It puts the practice app back to its start. It never touches your progress. A real organization has no such button, so there you use test accounts and delete calls.

> **Analogy:** a cook sets the table before the guests come and washes the dishes after. Nobody blames the guests for a dirty table.

> **Common mistake:** setting up data through the UI in every test. When the page changes, the whole suite breaks.

In plain English: use the fast API to prepare, use the page to check, and always clean up.

{{check:p10-capstone-build-suite-quiz:q1}}

Now practise this with a robot that uses the API only. You say what a healthy shop answers.

{{exercise:p10-capstone-build-suite-setup}}

## Concept 2: the three tests of the suite

Your plan says three kinds of test. Here is what each one checks.

```diagram
 UI test       page.goto -> fill form -> click -> read the page
                 (R1, R2, R3, R6: total on both pages)
 API test      request.post / request.get -> read status and body
                 (R4, R7: empty address, history)
 Network mock  page.route -> fulfill 500 -> read the banner
                 (R8: the page copes with a failure)
```

**The UI test.** It checks that the checkout page shows `$30.00` and that the confirmation page shows the same total. Two posters cost $25.00. Shipping is $5.00 because $25.00 is under $50.00. The page has the test id `checkout-total`, and the confirmation page has `order-total`.

**The API test.** It checks that an empty address is refused with status 422. A 422 means the input is not valid. It also checks that a good order, with status 201 (created), shows up in the history.

**The network-mock test.** A **mock** is a fake answer that you write. `page.route` catches a request, and `route.fulfill` answers it. You choose the status. Here you answer with 500, which means the server failed. The page must then show a banner and a Retry button.

```js
await page.route('**/api/lab/net/products*', async (route) => {
  await route.fulfill({ status: 500, json: { error: 'Planted failure' } });
});
await page.goto('/net-products.html');
// The page shows: Error 500: Could not load products.
```

> **Honest note:** the checkout page has no mock contract in the academy. So you practise the failure state on the products page of the network lab. The idea is the same for any page: answer the request yourself and check the message.

A **planted defect** is a bug that the academy switches on in the practice app on purpose. Your suite must pass on the healthy app and fail on each defect. Four defects are planted for this suite:

| Defect | Which test catches it |
|---|---|
| the confirmation total is $1 too high | UI test |
| an empty address is accepted | API test |
| the history loses the new order | API test |
| the error banner is hidden | network-mock test |

> **Common mistake:** a mock test that checks nothing the page does. Always check the text a user sees.

In plain English: one test for each kind of check, and each one is built to fail when its defect appears.

{{check:p10-capstone-build-suite-quiz:q3}}

{{check:p10-capstone-build-suite-quiz:q5}}

## Concept 3: the suite and its clean-up

The last step is the independent challenge. You get one file with seven marked places. Read the test names first. They say what each test must prove.

Two more facts help you:
- The clean-up runs after every test, even after a failed test.
- A hidden check runs after your suite. It looks for orders that your suite left behind. If your clean-up is missing, the check fails and tells you.

This exercise is slow, between 1 and 3 minutes. The runner runs your suite once on the healthy shop. Then it runs it four times more, once for each planted defect. Do not press Run again while it works.

{{check:p10-capstone-build-suite-quiz:q4}}

{{exercise:p10-capstone-build-suite-suite}}

If a defect is not caught, ask: "Which line of my test would fail on this defect?" If you cannot find that line, the test is too weak. Add a check for the thing that is broken.

{{check:p10-capstone-build-suite-quiz:q2}}

## Review checklist for this part

- [ ] Does each test make its own data?
- [ ] Does a clean-up run after every test?
- [ ] Does the suite pass on the healthy app?
- [ ] Does each test fail on its planted defect?
- [ ] Does each check look at what the user sees, or at the money, and not only at a status code?
- [ ] Do the checks use waiting assertions (such as `toHaveText`) and not fixed waits?
- [ ] Is all data made up?

## Check yourself

The end quiz has five questions. Some are also placed in the lesson above.

> **Interview connection:** "How do you test a failure that is hard to repeat?" A good answer says you mock the one request with `page.route`, you check what the user sees, and you keep an API test for the real server.

## What you just unlocked

You built a suite that mixes three kinds of test, prepares its own data and cleans up. Next you repair a broken suite and read run numbers honestly in `p10-capstone-debug-run`.
