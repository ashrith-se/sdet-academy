> **Mission:** By the end you can mock a success, an empty list, an error, a slow answer and an offline browser, and check the message the user sees for each.

**Time:** about 20 minutes. **Needs:** `s19-routing-core`. You use the products page `/net-products.html` of the practice app.

## Hook

The shop page works well on a good day. But what does the customer see when the server is slow, down or busy? Nobody knows until a test tries it. On a real server these days are rare, so you cannot plan them. With a mock you can create each bad day in two lines.

## Code you will see

| Code | Plain meaning |
|---|---|
| `route.fulfill({ status: 500, json: {...} })` | answer with a status and a JSON body |
| `route.fulfill({ headers: { 'retry-after': '9' } })` | add a response header |
| `route.fulfill({ body: '{' })` | send a body that is broken on purpose |
| `context.setOffline(true)` | switch the whole browser offline |
| `getByRole('alert')` | the error banner of the page |

## Concept 1: Success, empty and error answers

A page has more states than "it works". The products page has these:

| State | How to make it | What the user sees |
|---|---|---|
| Success | normal answer | a list, `Blue Notebook - $5` |
| Empty | `items: []` | `No products found` |
| HTTP error | status 400, 403, 404 or 5xx | `Error 500: Could not load products.` and a **Retry** button |
| Not signed in | status 401 | `You are not signed in. Please sign in and try again.` |
| Bad data | status 200, body is not JSON | `Something went wrong with the data` |

A **status code** is a number that tells how a request went. 400 means the request was bad. 401 means "not signed in". 403 means "you may not do this". 404 means "not found". 409 means "this clashes with what exists". 429 means "too many requests". 500 means "the server broke".

Mock an empty list:

```js
await page.route('**/api/lab/net/products*', (route) =>
  route.fulfill({ json: { items: [], page: 1, pages: 1, total: 0, q: '' } }),
);
await page.goto('/net-products.html');
await expect(page.getByTestId('empty-state')).toBeVisible();
await expect(page.getByTestId('empty-state')).toHaveText('No products found');
```

Expected result: the test passes and the page shows the empty message. The first check matters: the message exists in the page even when it is hidden, so `toHaveText` alone is not enough. If a developer breaks the empty state, the page stays blank and this test fails. That is the point of the test.

The same idea works for a `POST`. On the checkout page, mock `status: 201` to get `Order confirmed`. Mock `status: 400` with `{ errors: { name: 'Name is required' } }` to get a message under the name field. A mock for a `POST` also lets you check what was sent, because you can read `route.request().postDataJSON()`.

> **Analogy:** A mock is a flight simulator. The pilot does not wait for a storm. The simulator makes one in a minute, and nobody is in danger.

> **Common mistake:** checking only that "something shows". Check the exact text. `No products found` and a blank page are different results.

{{exercise:s19-mock-scenarios-empty}}

In plain English: each status or body makes a different state. Test each state on purpose.

## Concept 2: Slow, flaky, abort and offline

**A slow answer.** Wait inside the handler, then answer:

```js
await page.route('**/api/lab/net/products*', async (route) => {
  await new Promise((resolve) => setTimeout(resolve, 2500));
  await route.fulfill({ json: { items: [], page: 1, pages: 1, total: 0, q: '' } });
});
```

The page shows `Loading...`. After 2 seconds it shows `Still loading...`. When the answer arrives the loading message goes away. You will practise this in a later lesson.

**A flaky call** works only after some failures. The practice app has one: open `/net-products.html?source=flaky`. The first two calls answer `503`. The third works. The page shows `Error 503: Could not load products.` Press **Retry** twice, and the list appears. You can build the same with a counter in a mock. The counter starts at 0 and counts each call.

**An offline browser.** Open the page first. Then run `await context.setOffline(true)` and search. The page shows `You are offline`.

**An aborted request** is different. `route.abort()` fails one request while the browser is online. The page shows `Could not reach the server. Try again.`

**Rate limit.** Status 429 with the header `retry-after: 9` makes the page show `Too many requests, try again in 9 seconds`. The number comes from the header.

```diagram
  What breaks         Mock it with                Banner
  ------------------  --------------------------  ---------------------------
  server down         status 500                  Error 500: Could not ...
  rate limit          status 429 + retry-after    Too many requests, ...
  bad data            status 200 + body "{"       Something went wrong ...
  browser offline     context.setOffline(true)    You are offline
  request cut         route.abort()               Could not reach the server...
```

{{check:s19-mock-scenarios-quiz:q1}}

{{check:s19-mock-scenarios-quiz:q2}}

In plain English: a slow, flaky or offline server is only a different mock.

## Concept 3: Retry, lists that change and honest tests

**Retry.** The page has a **Retry** button. It sends the last request again. To test it, the first call must fail and a later call must work. Count the calls inside the handler:

```js
let calls = 0;
await page.route('**/api/lab/net/products*', (route) => {
  calls++;
  if (calls === 1) return route.fulfill({ status: 500, json: { error: 'down' } });
  return route.fulfill({ json: { items: [{ id: 1, name: 'Blue Notebook', price: 5 }], page: 1, pages: 1, total: 1, q: '' } });
});
```

After the click on **Retry** the page shows one product. A page whose Retry button does nothing fails this test.

**Pages and search.** The list sends `page` and `q` in the URL. A mock can read them with `new URL(route.request().url()).searchParams.get('page')` and return a different list for each page. You can also test the real server: click **Next** and check the request has `page=2`.

**Feature flags and dependent calls.** A **feature flag** is a setting that turns a feature on or off. A **dependent call** needs the answer of an earlier call. A mock can set the flag answer, or give the first call a fixed id. Then you check that the second call uses that id. The practice app has no visible feature flag page and no chain of two calls, so this part is taught here and in the quiz, and not in an exercise.

**Prove that the mock stayed local.** Read `/api/lab/net/hits` before and after. A mocked call is not counted. This shows that no real service was reached. All lab calls stay on your computer anyway.

**Do not mock everything.** A test that mocks every call tests only the mock. Mock the thing you cannot control: a failure, a slow server or an empty database. Keep a few end-to-end tests with the real server so you still know the pieces work together.

> **Common mistake:** a mock that always fails. If every call returns 500, **Retry** can never work. Use a counter so only the first call fails.

{{check:s19-mock-scenarios-quiz:q3}}

{{check:s19-mock-scenarios-quiz:q4}}

In plain English: mock the hard cases, keep some real tests, and count calls to prove what happened.

## Debug mission

{{exercise:s19-mock-scenarios-debug}}

The test said "fail when `calls >= 1`". That is true for every call. The retry could never work. The page was fine. The test was wrong.

## Boss challenge

{{exercise:s19-mock-scenarios-boss}}

## Check yourself

{{check:s19-mock-scenarios-quiz:q5}}

The end quiz has five questions.

> **Interview connection:** "How do you test an error state that is hard to make?" A good answer says: mock the response with the status or the failure, then assert the message the user sees. Name a few cases: 500, 401, 429, an empty list, bad data and offline. A strong answer also says that you keep some tests unmocked, so you do not only test the mock.

## What you just unlocked

You can create the bad days of a page on demand and check what the user sees. Next you will put this to work on the lab apps, with slow answers, races and a checkout form.
