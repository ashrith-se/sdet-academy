> **Mission:** By the end you can test all twelve common states of a data page, catch a race in a search box and check a form that sends data.

**Time:** about 18 minutes. **Needs:** `s19-mock-scenarios`. This lesson is a workout. You use the three lab pages: products, suggestions and checkout.

## Hook

A team ships a search box. It works in every demo. A week later a customer types fast and sees the answer for an older word. The bug only shows when answers come back in a different order. No normal test finds it. A test with a slow mock finds it in seconds.

## Code you will see

| Code | Plain meaning |
|---|---|
| `await new Promise((r) => setTimeout(r, 2500))` | wait 2500 milliseconds |
| `page.waitForTimeout(450)` | pause the test for 450 milliseconds |
| `input.pressSequentially('ab')` | type the keys one after the other |
| `new URL(route.request().url()).searchParams.get('q')` | read the `q` value from the request address |
| `form.requestSubmit()` | submit a form like a click on its button |

## Concept 1: The twelve states

Every page that loads data has the same twelve states. Learn them as a checklist.

| # | State | How to make it | The page shows |
|---|---|---|---|
| 1 | Success | normal answer | the list |
| 2 | Empty | `items: []` | `No products found` |
| 3 | Delayed | answer after a wait | `Loading...` |
| 4 | Spinner | no answer for 2 s | `Still loading...` |
| 5 | Server error | status 500 | `Error 500: Could not load products.` |
| 6 | Retry | first call fails, next works | the list, after **Retry** |
| 7 | Unauthorised | status 401 | `You are not signed in. Please sign in and try again.` |
| 8 | Rate limit | status 429 + `retry-after` | `Too many requests, try again in N seconds` |
| 9 | Malformed data | 200 with broken JSON | `Something went wrong with the data` |
| 10 | Offline | `context.setOffline(true)` | `You are offline` |
| 11 | Suggestions | the search box | a list under the box |
| 12 | Pagination | `Next` and `Previous` | `Page 2 of 3` |

You have met most of them already. Here is the delayed state. The answer comes after 2.5 seconds:

```js
await page.route('**/api/lab/net/products*', async (route) => {
  await new Promise((resolve) => setTimeout(resolve, 2500));
  await route.fulfill({ json: { items: [{ id: 1, name: 'Blue Notebook', price: 5 }], page: 1, pages: 1, total: 1, q: '' } });
});
await page.goto('/net-products.html');
// first:  Loading...
// later:  Still loading...
// last:   Blue Notebook - $5
```

> **Analogy:** A waiter has a few answers: "here is your meal", "we have nothing", "please wait" and "the kitchen is broken". A page has the same kind of answers for data.

Each state has its own message. A user who sees the wrong message is confused. A test that checks each message protects the user.

{{exercise:s19-network-lab-apps-slow}}

In plain English: twelve states, twelve mocks, twelve messages to check.

## Concept 2: Suggestions, debounce and races

Open `/net-suggestions.html`. When you type, a list of suggestions appears. Two ideas matter here.

**Debounce** means: wait a little after the last key before sending a request. Here the page waits 300 milliseconds. Typing `blue` fast sends one request, not four. Count requests with `page.on('request')`, and the test can prove it.

**A race** means two requests run at the same time, and the slower one is the older one. Look:

```diagram
  time ->   0ms        300ms         750ms      1050ms      1500ms
  typed     a                        ab
  request   -------- ask "a" ------------------------------> answer "a" (slow)
  request                            -- ask "ab" -> answer "ab" (fast)

  Correct page: shows the answer for "ab".
  Page with the bug: the old answer for "a" arrives last and replaces it.
```

A good page ignores old answers. The practice app has a bug `net-suggest-race` where the old answer wins. To catch it, your mock must make the answer for `a` slow and every other answer fast. Then you wait long enough and check that the list is the **new** one.

Real servers are not slow on purpose. Only a mock gives you full control of the order of answers.

> **Common mistake:** a mock that answers every request at once. The answers then arrive in the right order, the test is green, and the bug stays hidden. A green test is only useful when it can also go red.

{{check:s19-network-lab-apps-quiz:q1}}

{{check:s19-network-lab-apps-quiz:q2}}

In plain English: debounce limits the requests. A race needs a slow old answer to show up.

## Concept 3: Pagination, unauthorised and a form that sends data

**Pagination.** The products page shows 4 products per page, in 3 pages. **Next** asks for `page=2`. Check the request, and check the text `Page 2 of 3`. The page takes `page` and `pages` from the server's answer, so a mock can say `"page": 2, "pages": 3` and the page believes it.

**Unauthorised.** Status 401 means the user is not signed in. The page shows a message with a **Retry** button. Open `/net-products.html?simulate=401` to see it with the real server, or mock the status.

**The checkout form** sends data. Three things matter:

1. **Double submit.** If a user clicks twice, the page must send one request only. The button is disabled while the request is pending. Test it with a slow mock, one click and `form.requestSubmit()`. Count the requests. The expected count is 1.
2. **Validation answer.** A `400` answer lists the wrong fields: `{ "errors": { "name": "Name is required" } }`. The page shows one message per wrong field, and none for the fine fields.
3. **Server error.** Any other error status shows `Order failed. Please try again later.`

```diagram
  click  ----> request 1 (pending, button disabled)
  submit ----> ignored on a healthy page
               sent again on the page with the bug net-duplicate-submit-allowed
```

> **Try this:** For your own practice project, write one test for each of the twelve states on the products and suggestions pages. Name each test after its state. This is Project 5 of the academy: network mocking.

{{check:s19-network-lab-apps-quiz:q3}}

{{check:s19-network-lab-apps-quiz:q4}}

In plain English: check the request, check the message, and check that a double click sends only one order.

## Debug mission

{{exercise:s19-network-lab-apps-debug}}

The mock answered every query at once. The old answer never came late, so the bug had no chance to show. The test was green and useless. A slow answer for `a` fixes that.

## Boss challenge

{{exercise:s19-network-lab-apps-boss}}

## Check yourself

{{check:s19-network-lab-apps-quiz:q5}}

The end quiz has five questions.

> **Interview connection:** "How would you test a search box with suggestions?" A good answer names three things: the debounce (count the requests), the race (delay an old answer and check the newest wins), and the empty and error states. Another question may be: "How do you test that a form cannot be submitted twice?" Say: slow the answer with a mock, submit twice and count the requests.

## What you just unlocked

You have a full checklist of page states and you have used it on real pages. Next you will save network calls in a HAR file and replay them.
