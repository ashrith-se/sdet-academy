> **Mission:** By the end you can explain a CORS block, test it in the browser, read the cache counters of the server and name what mocking cannot do.

**Time:** about 18 minutes. **Needs:** `s19-websocket-service-workers`. This is the second half of the topic "WebSockets, service workers, CORS and caching". You use `/net-cors.html` and `/net-profile.html`.

## Hook

A developer says: "The API works in Postman, but the page shows a CORS error." The test team says: "The server sent the data, I saw it in the log." Both are right. The server answered. The browser hid the answer from the page. This lesson shows why, and what a test can do about it.

## Code you will see

| Code | Plain meaning |
|---|---|
| `access-control-allow-origin` | the header that lets a page from another origin read the answer |
| `?allow=1&preflight=1` | page switches: the server allows the call, and the browser asks first |
| `request.get('/api/lab/net/hits')` | read the server call counters |
| `/api/lab/net/cached-stats` | counters for full answers and `304` answers |

## Concept 1: CORS

An **origin** is the scheme, the host name and the port together. `http://127.0.0.1:4320` and `http://localhost:4320` are **two origins**, although they are the same server.

By default, a page may not read an answer from another origin. The rule is called **CORS**: Cross-Origin Resource Sharing. The other server must say "yes" with a header.

On `/net-cors.html` the page asks the other host name. Press **Ask the other origin**:

```diagram
  page on 127.0.0.1  --- GET http://localhost/... --->  server
                     <-- 200 data (no allow header) --
  browser: "no allow header, so I hide the data from the page"
  page shows: CORS blocked: the browser did not let the page read the data

  with ?allow=1 the server adds: access-control-allow-origin: <the page origin>
  page shows: CORS allowed: the page read the data: Hello across origins
```

Two facts are easy to miss:

1. The server **still receives** the blocked request. You can see it in `/api/lab/net/hits`. Only the browser hides the answer.
2. A failed `fetch` looks the same for a CORS block, for offline and for an abort. The page code only sees an error. It cannot tell which one it was.

If the page also sends a special header, the browser first asks the server with an `OPTIONS` request. This is a **preflight**. Only when the server allows the header does the real request go out. The page option `?allow=1&preflight=1` lets you see it.

> **Analogy:** CORS is a guard at a door. The guard lets you read a letter from another house only if the sender wrote "OK to show" on the envelope. The postman has already delivered it. The guard decides what you may read.

{{exercise:s19-cors-and-caching-cors}}

In plain English: CORS is a browser rule. The server still gets the call.

## Concept 2: Mocks and CORS

Here is a surprise. You mock the cross-origin call with a plain answer and no allow header:

```js
await page.route('**/api/lab/net/cors*', (route) =>
  route.fulfill({ json: { message: 'Mock across origins' } }),
);
// The page shows: CORS allowed: the page read the data: Mock across origins
```

We ran this test in the lab. The page could read the mocked data, although the mock had no allow header. Playwright adds the CORS headers to a fulfilled answer for you. So a mock can **hide** a real CORS problem. The real server may still block the page.

What does that mean for your tests?

- A mock tests how the page reacts to the data. It does not prove that the real server allows the page.
- To check the real server, run one test with **no** mock, as in the exercise before.
- If a preflight is involved, the real server must also answer the `OPTIONS` request. The page option `?allow=1&preflight=1` shows the allowed case. Without `allow=1` the page is blocked.

> **Common mistake:** a green mocked test that makes you feel safe about CORS. Only a test against the real server shows the real answer.

{{check:s19-cors-and-caching-quiz:q1}}

{{check:s19-cors-and-caching-quiz:q2}}

In plain English: a mock can hide a CORS problem. Test the real server once.

## Concept 3: Caches and the limits of mocking

A **cache** is a saved copy of an answer. The browser keeps copies so it does not ask again. The practice app has two cache modes on `/net-profile.html`:

| Button | What the server sends | What the browser does |
|---|---|---|
| **Fetch cached data** | `Cache-Control: public, max-age=60` and `ETag: "net-lab-v1"` | uses its copy for 60 seconds, no new request |
| **Fetch with revalidation** | `Cache-Control: no-cache` | asks every time. The server answers `304 Not Modified` |

An **ETag** is a label for a version of the answer. The browser sends it back in `If-None-Match`. If the label is still right, the server sends only `304`: "your copy is still good". A `304` has no body, so it is cheap.

You can see the effect in the counter. Press **Fetch cached data** twice, then **Show server counter**:

```
Server sent the full body 1 times and answered 304 Not Modified 0 times
```

The second click was answered by the browser itself. The server never saw it.

Two limits of mocking, to remember:

- A mocked call never reaches the server, so the server counter stays at 0 for it.
- Turning on routing **disables the browser's HTTP cache**. This is written in the Playwright documentation of `page.route`. So do not test caching in a test that uses routes.

Other limits you now know: a service worker can answer before your mock. WebSockets need `routeWebSocket`. A mock can hide a CORS problem, because it cannot prove the real server sends the allow header. A mocked stream arrives all at once. A mock tests how the page reacts. It does not test the real server.

> **Common mistake:** testing the cache and a route in the same test. Routing turns the cache off. The result no longer shows real browser behaviour.

{{check:s19-cors-and-caching-quiz:q3}}

{{check:s19-cors-and-caching-quiz:q4}}

In plain English: a cache hit never reaches the server. A mock never reaches it either. Do not mix them.

## Debug mission

{{exercise:s19-cors-and-caching-debug}}

The call has a special header, so the browser sent a preflight first. The server only says "yes" when the page asks with `allow=1`. The address needed both switches.

## Boss challenge

{{exercise:s19-cors-and-caching-boss}}

## Check yourself

{{check:s19-cors-and-caching-quiz:q5}}

The end quiz has five questions.

> **Interview connection:** "What is CORS, and who enforces it?" A good answer says: it is a browser rule. The server tells the browser which origins may read the answer, with `Access-Control-Allow-Origin`. The server still gets the request. Another question: "What can you not do with Playwright mocking?" Say: a mock does not prove the real server works, service workers can bypass routes, routing turns off the HTTP cache, and a mocked stream has no real timing.

## What you just unlocked

You finished Stage 19. You can watch, mock, record and replay network calls and you know the limits. In Stage 20 you will think about test strategy as a whole.
