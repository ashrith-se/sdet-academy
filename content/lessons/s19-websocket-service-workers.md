> **Mission:** By the end you can mock a WebSocket server, mock a live event stream and explain why a service worker can hide your mock.

**Time:** about 18 minutes. **Needs:** `s19-routing-core`. This is the first half of the topic "WebSockets, service workers, CORS and caching". The second half is the next lesson. Every exercise here runs a real browser against the practice app pages `/net-realtime.html` and `/net-sw.html`.

## Hook

A chat page shows new messages the moment they arrive. A normal `fetch` call cannot do that, because it asks once and gets one answer. The page uses a WebSocket instead. Your usual route mock does not see it. And a shop page that works offline uses a service worker that answers calls before your mock can. Both surprise testers. After this lesson they will not surprise you.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.routeWebSocket(url, handler)` | play the WebSocket server in your test |
| `ws.send('text')` | send a message from the fake server to the page |
| `ws.onMessage((message) => ...)` | run code when the page sends a message |
| `route.fulfill({ contentType: 'text/event-stream', body })` | answer with a stream of events |
| `test.use({ serviceWorkers: 'block' })` | stop service workers in this test file |

## Concept 1: WebSockets

A normal request is a question and an answer, and then it is over. A **WebSocket** is a connection that stays open. Both sides can send messages at any time.

```diagram
  fetch:       page --question--> server --answer--> (finished)

  WebSocket:   page <==== open connection ====> server
                    message  ->   <-  message
                    <-  message   message  ->
```

On the page `/net-realtime.html` the server sends `Welcome`. It answers every text with `echo: <text>`. The status shows `Connected`.

`page.route` does not catch WebSockets. Use `page.routeWebSocket`. Your test then plays the server:

```js
await page.routeWebSocket(/\/api\/lab\/net\/ws$/, (ws) => {
  ws.send('Mock hello');
  ws.onMessage((message) => ws.send(`mock echo: ${message}`));
});
await page.goto('/net-realtime.html');
// ws-status shows: Connected
// the list shows:  Mock hello
// after "ping":    mock echo: ping
```

In this code the real server is **not** used. The page connects to your fake. If you want the real server too, call `ws.connectToServer()` inside the handler. That lets you pass messages through or change them. This lesson does not run that second option.

What is not covered by Playwright? You cannot easily test timing with real tickers or reconnects unless you build that into the mock. Keep WebSocket tests small: one message in, one message out.

> **Analogy:** A WebSocket is a phone call. A `fetch` is a text message with one reply. Your mock is an actor who answers the phone.

{{exercise:s19-websocket-service-workers-ws}}

In plain English: a WebSocket stays open. `routeWebSocket` lets your test be the server.

## Concept 2: Live events with Server-Sent Events

**Server-Sent Events** (SSE) is a simpler live feature. The page opens one request. The server keeps it open and sends lines of text. Only the server sends. The page `/net-realtime.html` has a button **Start live events**. It shows `update 1`, `update 2` and `update 3`, then the status `Finished`.

SSE is a normal HTTP request. So `page.route` works. The answer must use the type `text/event-stream`:

```js
await page.route('**/api/lab/net/events*', (route) =>
  route.fulfill({
    contentType: 'text/event-stream',
    body: 'data: hi\n\ndata: there\n\nevent: done\ndata: x\n\n',
  }),
);
// The list shows: hi, there. The status shows: Finished
```

Each event is a line `data: ...` followed by an empty line. The special event `done` tells this page to finish.

A mocked stream is sent all at once. It cannot test a long, slow stream. That is a limit of the mock.

{{check:s19-websocket-service-workers-quiz:q1}}

{{check:s19-websocket-service-workers-quiz:q2}}

In plain English: SSE is one long answer in pieces. A mock can send the pieces in one go.

## Concept 3: Service workers

A **service worker** is a small script that the browser runs in the background for a site. It sits between the page and the network. It can answer a request from its own cache, and then the network never sees it.

```diagram
  page --fetch--> [ service worker ] --(cache miss)--> network
                         |
                         +--(cache hit)--> answers itself
```

On `/net-sw.html`, the worker answers one URL, `/api/lab/net/sw-data`. The first click goes to the network and is saved. Later clicks come from the worker. The page then shows `Served from service worker`.

Here is the trap. By default the context **allows** service workers. A request answered by the worker is not seen by `page.route`. Your mock never runs and the real data shows up.

The fix is a context option:

```js
test.use({ serviceWorkers: 'block' });   // above the tests of the file
```

or `browser.newContext({ serviceWorkers: 'block' })`. With `'block'` the page sends every request to the network, so `page.route` sees all of them.

When do you want the real worker? When the worker itself is the thing you test: for example "the second click is served from the worker". Then you leave the default `'allow'`.

> **Common mistake:** a mock that works on the first run and seems to "stop working". A service worker cached the real answer. Block workers in tests that use mocks.

> **Analogy:** A service worker is a clerk with a notebook who answers common questions at the door. Visitors never reach the manager. Your mock is a note for the manager, so the clerk never reads it.

{{check:s19-websocket-service-workers-quiz:q3}}

In plain English: a service worker can answer before your mock. Block it when you mock.

## Debug mission

{{exercise:s19-websocket-service-workers-debug}}

The service worker answered with the real data, so the route never saw the call. One line, `test.use({ serviceWorkers: 'block' })`, fixes it.

## Boss challenge

{{exercise:s19-websocket-service-workers-boss}}

## Check yourself

{{check:s19-websocket-service-workers-quiz:q4}}

The end quiz has five questions.

> **Interview connection:** "How do you test a page that uses WebSockets?" A good answer says: use `page.routeWebSocket` to play the server, send a message from the mock and check the page. Keep the test small. For a service worker: "My mock does not run. Why?" The worker may answer before the route. Block service workers in the context.

## What you just unlocked

You know what a route can and cannot see: WebSockets need their own mock, and service workers can hide requests. Next you will learn about CORS and caches, and the limits of mocking.
