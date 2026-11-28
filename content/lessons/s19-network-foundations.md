> **Mission:** By the end you can catch the requests a page sends, read their method, address and body, and name the difference between an HTTP failure and a network failure.

**Time:** about 18 minutes. **Needs:** `s07-assertions-core`, `s07-sync-autowaiting` and `s09-browser-context-page`. This lesson is practised with real Playwright tests against the local practice app.

## Hook

A tester says: "The Place order button works. I saw the confirmation." Later a customer finds that every order has quantity 1. The page showed a nice message, but it sent the wrong data. A test that only looks at the screen cannot see this. A test that also looks at the request can.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.on('request', fn)` | run `fn` each time the page sends a request |
| `page.on('response', fn)` | run `fn` each time an answer arrives |
| `page.waitForRequest(url)` | wait until one request matches `url` |
| `request.method()` | the verb, for example `GET` or `POST` |
| `request.postDataJSON()` | the body of the request, read as JSON |
| `response.status()` | the status number, for example `200` or `500` |

## Concept 1: What happens when a page asks for data

Open a shop page. It shows products. The page asked a server for them. This is the whole trip:

```diagram
  Page (browser)                         Server
       |  1. request: GET /products?page=1   |
       |------------------------------------>|
       |                                     |  2. server works
       |  3. response: 200 + JSON body       |
       |<------------------------------------|
       |  4. page draws the list             |
```

A **request** is a message from the page to a server. A **response** is the answer. Every request has a **method**, an **URL** (the address), **headers** (small labels such as `content-type`) and sometimes a **body** (the data).

Some words you will use every day:

| Part | Example | Meaning |
|---|---|---|
| Method | `GET`, `POST` | `GET` reads data. `POST` sends new data. |
| URL | `/api/lab/net/products?page=1` | where the request goes |
| Header | `content-type: application/json` | a label about the message |
| Body | `{"name":"Sam","quantity":2}` | the data that is sent |
| Status | `200`, `404`, `500` | a number that says how it went |

Two kinds of tests use these words. **API testing** sends requests itself, with no page. You will learn it in Stage 18. **Network mocking** keeps the page and controls the answers. They work together. They are not the same thing.

> **Analogy:** A request is a letter to a shop. The response is the shop's reply. The status is the first line of the reply: "Yes", "Not found" or "Our shop is broken".

> **Try this:** Open the practice app in your own browser. Press F12 and open the **Network** tab. Reload `/net-products.html`. Click the `products` row. You see the method, the URL, the headers, the status and the time. Your test can read the same things.

{{check:s19-network-foundations-quiz:q1}}

In plain English: a page asks, a server answers, and your test can watch both.

## Concept 2: Read the request that the page sends

Look at the checkout page. It sends this request when you press **Place order**:

```diagram
  POST /api/lab/net/orders
  content-type: application/json

  {"name":"Sam","productId":2,"quantity":2}
```

Your test can wait for this request and read it:

```js
const requestPromise = page.waitForRequest('**/api/lab/net/orders');
await page.getByTestId('place-order').click();
const request = await requestPromise;

request.method();        // 'POST'
request.postDataJSON();  // { name: 'Sam', productId: 2, quantity: 2 }
```

Note the order. You **start** waiting first. Then you click. The request leaves at the moment of the click. If you start waiting after the click, you are too late.

Why check the body? The page may show "Order confirmed" even when it sent the wrong number. A request check finds that bug. It is also fast, because it does not need to look at the screen.

> **Common mistake:** writing `await page.waitForRequest(...)` after the click. Save the promise first, then click, then await the promise.

{{exercise:s19-network-foundations-payload}}

In plain English: catch the request, then compare its method and body with what you expect.

## Concept 3: Events, status and timing

You can also listen to every request and response. This is useful when you do not know which request you need.

```js
const statuses = [];
page.on('response', (response) => {
  if (response.url().includes('/api/lab/net/products')) statuses.push(response.status());
});
await page.goto('/net-products.html');
// statuses is [200]
```

A **response** event fires when an answer arrives. Its `status()` is the number. A status from 200 to 299 means success. A status of 400 or more means an error.

**Timing** means how long a call took. The Network panel shows it in the Time column. A test can read the same number. Playwright keeps it in `request.timing()`.

To get a number you can predict, slow the call down with a mock. The mock below waits 400 milliseconds before it answers:

```js
await page.route('**/api/lab/net/products*', async (route) => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  await route.fulfill({ json: { items: [], page: 1, pages: 1, total: 0, q: '' } });
});
const responsePromise = page.waitForResponse('**/api/lab/net/products*');
await page.goto('/net-products.html');
const response = await responsePromise;
await response.finished();                        // wait until the answer is complete
const timing = response.request().timing();
console.log(Math.round(timing.responseEnd));
```

Expected output: a number a little above 400, for example `411`. The number is in milliseconds. `responseEnd` counts from the start of the request (`startTime`) to the end of the answer. A value of `-1` means the browser has no number for that step. In this mocked call the steps for the network connection, such as `domainLookupStart`, are `-1`.

You can also measure with events. Save `Date.now()` in the `request` event and again in the `response` event. The difference is the wait. The first way is more exact.

Keep the check loose. A busy computer is slow at random. Use a limit, not an exact number:

```js
expect(timing.responseEnd).toBeGreaterThanOrEqual(400); // our mock waited 400 ms
expect(timing.responseEnd).toBeLessThan(3000);          // a generous limit
```

The 400 here is the wait that your own mock added. It shows how to read the number. It does not measure the real speed of a server. For a real speed test, use a limit that fits your team and run it more than once.

{{check:s19-network-foundations-quiz:q-gap1}}

{{check:s19-network-foundations-quiz:q-gap2}}

In plain English: `request.timing().responseEnd` is the time in milliseconds. Check it against a limit, not an exact number.

{{check:s19-network-foundations-quiz:q2}}

Now the most useful idea of this lesson. Two different things can fail:

| Failure | What happens | What the test sees |
|---|---|---|
| **HTTP failure** | The server answers with an error status, for example 500 | a `response` event with status 500 |
| **Network failure** | There is no answer: offline, blocked or cut | a `requestfailed` event and no response |

Try both on the products page. The address `/net-products.html?simulate=500` asks the real server for a 500 answer. The page shows `Error 500: Could not load products.` With `route.abort()` the request fails. The page shows `Could not reach the server. Try again.`

> **Analogy:** An HTTP failure is a shop that answers "We are closed." A network failure is a phone line that is dead. In the first case you got an answer. In the second you got nothing.

{{check:s19-network-foundations-quiz:q3}}

In plain English: a failed status is an answer you do not like. A failed request is no answer at all.

## Debug mission

{{exercise:s19-network-foundations-debug}}

The wait started after the click. The request was already gone, so Playwright waited for a request that never came again. Start the wait first, then click.

## Boss challenge

{{exercise:s19-network-foundations-boss}}

## Check yourself

{{check:s19-network-foundations-quiz:q4}}

The end quiz has five questions.

> **Interview connection:** "What is the difference between API testing and network mocking?" A good answer says: API testing sends requests directly and checks the server. Network mocking keeps the browser and controls the answers, so you can test how the page behaves. Both are useful. You may also be asked how you check that a page sent the right data. Say: wait for the request before the click and check the method, the URL and the body.

## What you just unlocked

You can watch requests and responses and name the difference between an HTTP failure and a network failure. Next you will learn to **change** the answers with `page.route`.
