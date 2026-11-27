# Network Mocking Lab contract (Stage 19)

Owner: practice-app agent. Server code: `src/practice-app/labs/network-lab.ts`. Pages: `src/practice-app/public/net-*.html|js`.
Tests that prove it: `tests/practice-app/lab-network.test.ts`. Lesson authors rely only on this document.

General rules
- Base URL is the practice app (`http://127.0.0.1:PORT`). Every page has a "Back to labs" link to `/lab.html`. No external URLs. Works offline.
- All state is in memory. `POST /__reset` clears it (flaky counter, orders, cache counters, hit counts, analytics count).
- Pages read planted bugs from `GET /api/flags` (the harness sends header `x-mutant: <id>`). `/api/flags` is outside `/api/lab/net/`, so a route like `**/api/lab/net/**` does not break it. Do not route `**/api/**` with a broad glob without `route.fallback()` or `route.continue()` for `/api/flags`.
- Planted bugs live in the page JavaScript, not in the endpoints, so mocked tests still see them.
- The server wraps every response with `Cache-Control: no-store` except `/cached`.
- Every `/api/lab/net/*` request is counted by name. `GET /api/lab/net/hits` returns e.g. `{"profile":1,"products":1,"settings":1,"avatar.svg":1}`. A mocked or HAR-replayed request never reaches the server, so it is not counted. (`/hits` itself is not counted.)
- Query `?simulate=` on a PAGE URL is passed on to the real endpoint: `500`, `429` (with `Retry-After: 7`), `401`, `malformed` (HTTP 200, broken JSON), `slow` (3 s delay), `empty` (products only). Examples: `/net-products.html?simulate=429`, `/net-checkout.html?simulate=500`. Checkout also passes `?delay=slow` (800 ms on a good order).

## Pages

### 1. `/net-products.html` (products list)
Endpoint: `GET /api/lab/net/products?page=<n>&q=<text>`. 12 products, 4 per page, so 3 pages. Healthy body:
`{"items":[{"id":1,"name":"Blue Notebook","price":5}, ...],"page":1,"pages":3,"total":12,"q":""}`. Search is a case-insensitive "contains" on the name (`q=pen` gives Black Pen, Blue Pen, Green Pen, Pencil Case; one page). The page shows `page` and `pages` from the response body.

| State | How to see it | Visible text / role / test id |
|---|---|---|
| Loading | while waiting | `getByRole('status')` (test id `loading`) text `Loading...` |
| Slow | no answer for 2 s | same status element changes to `Still loading...` |
| List | items | `getByTestId('product-list')`, each `getByTestId('product-item')` text `Blue Notebook - $5` |
| Pager | list shown | `getByTestId('page-indicator')` text `Page 2 of 3`; `prev-button` (Previous), `next-button` (Next); Previous disabled on page 1, Next disabled on the last page |
| Empty | `items: []` | `getByTestId('empty-state')` text `No products found` |
| HTTP error | status 400, 403, 404, 5xx | `getByRole('alert')` (test id `error-banner`) text `Error 500: Could not load products.`; `getByTestId('retry-button')` (Retry) |
| Unauthorised | status 401 | alert `You are not signed in. Please sign in and try again.` + Retry |
| Rate limit | status 429 | alert `Too many requests, try again in N seconds`. N comes from the `Retry-After` header (default 5) |
| Bad data | 200 with body that is not JSON | alert `Something went wrong with the data` + Retry |
| Offline | `context.setOffline(true)` | alert `You are offline` + Retry |
| Network failure (not offline) | `route.abort()` | alert `Could not reach the server. Try again.` + Retry |

Controls: `search-input` (label "Search products"), `search-button` ("Search", Enter also searches). The status, error and list areas are hidden (not removed) when not in use, so use `toBeHidden()`.
Retry runs the last request again. Overlapping requests: only the newest one is shown.

Flaky retry: open `/net-products.html?source=flaky`. The page calls `GET /api/lab/net/flaky` (ignores page/q). Calls 1 and 2 return `503 {"error":"Temporary failure","attempt":n}`; call 3 and later return the normal products body (plus `attempt`). Page shows `Error 503: Could not load products.`; click Retry twice to reach the list. `POST /__reset` starts the count again.

### 2. `/net-suggestions.html`
Endpoint: `GET /api/lab/net/suggest?q=<text>` returns `{"q":"blue","suggestions":["Blue Notebook","Blue Pen"]}` (max 5; words starting with the text; one-letter searches answer after 600 ms, longer ones after about 30 ms, so the order of answers can differ from the order of requests).
Input `getByLabel('Search')` / `suggest-input`. The page waits 300 ms after the last key (debounce), then sends one request. An empty box sends nothing.
| State | Visible |
|---|---|
| List | `suggest-list`, items `suggest-item` (each contains a button with the text); clicking one fills the input and shows `suggest-picked` text `You picked: Blue Pen` |
| Empty | `suggest-empty` text `No suggestions` |
| Error (any non-2xx, bad JSON, abort) | `getByRole('alert')` (test id `suggest-error`) text `Could not load suggestions` |
Practises: debounce (count requests with `page.on('request')`), `route.fulfill` with delay, response order, `request.postData`/URL query assertions.

### 3. `/net-checkout.html`
Form: `getByLabel('Your name')`, `getByLabel('Product')` (values 1-4: Blue Notebook, Red Notebook, Black Pen, Blue Pen), `getByLabel('Quantity')` (number, default 1), button `place-order` ("Place order"). The form has no browser validation, so the server answers.
Request: `POST /api/lab/net/orders`, `content-type: application/json`, body `{"name":"Sam","productId":2,"quantity":2}` (name is a string, the other two are numbers).
Responses: `201 {"id":"ORD-1001","name":"Sam","productId":2,"quantity":2}` (ids count up); `400 {"errors":{"name":"Name is required","productId":"Choose a product","quantity":"Quantity must be a whole number from 1 to 10"}}` (only the wrong fields appear); `GET /api/lab/net/orders` returns `{"count":n,"orders":[...]}`.
| State | Visible |
|---|---|
| Confirmed (201 or 200) | `order-confirmation` (role status) text `Order confirmed. Order id: ORD-1001`; the id is in `order-id` |
| Validation (400) | `validation-errors` (role alert) with one `<p>` per field: `error-name`, `error-productId`, `error-quantity` |
| Server error (any other status) | `checkout-error` (role alert) `Order failed. Please try again later.` |
| Network failure | `checkout-error`: `You are offline` (when offline) or `Could not reach the server. Try again.` |
Duplicate-submit protection: while a request is pending the button is disabled and a second submit is ignored. Test it with a delayed `route.fulfill` and `form.requestSubmit()` twice, then count requests.
Practises: `page.waitForRequest` + `request.postDataJSON()`, `request.method()`, `request.headers()`, mocking 400/500, `route.fetch()` + change the body, `route.continue({ postData })`.

### 4. `/net-profile.html` (profile, image, analytics, cache)
Endpoints:
- `GET /api/lab/net/profile` -> `{"id":7,"name":"Sam Rivers","email":"sam.rivers@example.test","plan":"Free"}`. Shown in `profile-name`, `profile-email`, `profile-plan`. While loading, `profile-loading` (role status) says `Loading...`. On failure `profile-error` (role alert) says `Could not load profile`.
- `GET /api/lab/net/avatar.svg` -> an SVG image (resource type `image`) in `<img data-testid="avatar" alt="Profile picture">`. If the image is blocked or fails, the image is hidden and `avatar-fallback` shows `Avatar failed to load`.
- `POST /api/lab/net/analytics` (body `{"event":"profile_viewed"}`, answer `204`). `analytics-status` says `Analytics sent`, or `Analytics was blocked. The page still works.` when the call fails or is not 2xx. `GET /api/lab/net/analytics` returns `{"count":n}`.
- Cache: `GET /api/lab/net/cached` returns `{"message":"Hello from the cache lab","version":1}` with `ETag: "net-lab-v1"` and `Cache-Control: public, max-age=60`; with header `If-None-Match: "net-lab-v1"` it returns `304`. `GET /api/lab/net/cached?mode=revalidate` has `Cache-Control: no-cache`, so the browser asks again every time (the server answers 304). `GET /api/lab/net/cached-stats` returns `{"served":n,"notModified":m}` (full bodies sent versus 304 answers).
  UI: `cache-button` ("Fetch cached data"), `cache-revalidate-button` ("Fetch with revalidation"), result in `cache-result` (`Got: Hello from the cache lab (version 1)`), `cache-stats-button` ("Show server counter") fills `cache-stats`: `Server sent the full body 1 times and answered 304 Not Modified 0 times`.
  Verified behaviour (fresh context): two clicks on "Fetch cached data" give served=1 (the second comes from the browser cache); two clicks on "Fetch with revalidation" give served=1 and notModified=1.
Practises: `route.abort()` on analytics and on `request.resourceType() === 'image'`, `route.fulfill({ json })`, `response.headers()`, `page.on('response')`, cache awareness (a mocked request is never cached by the server counter).

### 5. `/net-har.html` (HAR)
Makes three calls at once, all with header `authorization: Bearer demo-token-abc`: `GET /api/lab/net/profile`, `GET /api/lab/net/products?page=1`, `GET /api/lab/net/settings`.
Settings body: `{"theme":"light","language":"en","notifications":true,"apiKey":"demo-key-123456"}` plus header `Set-Cookie: lab_session=demo-session-123; HttpOnly` (fake secrets to practise sanitising HAR files).
Visible: `har-status` (role status) `Loading...` then `All 3 calls finished` (or `Some calls failed: settings`); `har-profile` `Profile: Sam Rivers`; `har-products` `Products: Blue Notebook, Red Notebook, Black Pen, Blue Pen (12 in total)`; `har-settings` `Settings: theme light, language en`.
Commands (verified on Playwright 1.63.0):
```ts
// 1. Record. The file is written when the context closes.
const context = await browser.newContext();
const page = await context.newPage();
await page.routeFromHAR('lab.har', { url: '**/api/lab/net/**', update: true });   // also update: true, updateContent: 'embed', updateMode: 'minimal' (defaults)
await page.goto(baseURL + '/net-har.html');
await expect(page.getByTestId('har-status')).toHaveText('All 3 calls finished');
await context.close();
// 2. Replay. Strict: anything not in the file is aborted (notFound: 'abort' is the default).
await page2.routeFromHAR('lab.har', { url: '**/api/lab/net/**', notFound: 'abort' });
// Lenient: 'fallback' sends unknown requests to the real server.
```
Prove replay with `GET /api/lab/net/hits`: the counts do not grow during replay. Edit the saved HAR text (for example change `"theme":"light"` to `"theme":"dark"`) and the page shows `Settings: theme dark, language en`. Keep the `url` filter so the page itself (`/net-har.html`, `.js`) still comes from the real server. Sanitise: remove the `authorization` request header, the `set-cookie` response header and `apiKey` from the file before sharing it. `context.routeFromHAR` also exists with the same options.

### 6. `/net-realtime.html` (WebSocket and Server-Sent Events)
WebSocket: the page opens `ws://<host>/api/lab/net/ws`. `ws-status` (role status): `Connecting...`, `Connected`, `Disconnected`. Messages go into `ws-messages`; each is `ws-message`. Server behaviour: sends `Welcome` on connect; replies `echo: <text>` to every text message; the text `start` (button `ws-ticker`, "Start ticker") sends `tick 1`, `tick 2`, `tick 3` at 200 ms steps. Input `ws-input` (label "Message") and button `ws-send` ("Send"). Mock it with `page.routeWebSocket(/\/api\/lab\/net\/ws$/, ws => { ws.send('Mock hello'); ws.onMessage(m => ws.send('mock echo: ' + m)); })` (without `ws.connectToServer()` the real server is not used).
Server-Sent Events: button `sse-start` ("Start live events") opens `GET /api/lab/net/events` (optional `?count=n`, 1-10, default 3). Server sends `data: update 1` ... `data: update 3`, then `event: done`. List `sse-messages`, items `sse-message` text `update 1`; `sse-status` goes `Not started`, `Connecting...`, `Receiving`, `Finished` (or `Disconnected` on failure). To mock use `route.fulfill({ contentType: 'text/event-stream', body: 'data: hi\n\nevent: done\ndata: x\n\n' })`.

### 7. `/net-sw.html` (service worker)
Registers `/net-sw.js` with scope `/`. `sw-status`: `Starting...`, `Service worker ready`, `Service worker failed to start`, `Service workers are not available`, `Service worker removed` (after `sw-unregister`, "Remove service worker", which also deletes the cache `net-lab-sw`).
`sw-fetch` ("Fetch data") calls `GET /api/lab/net/sw-data` (`{"message":"Hello from the network","servedBy":"network"}`). Only that URL is handled by the worker, cache-first: first click goes to the network and is stored; later clicks are answered by the worker with header `x-served-by: service-worker`. `sw-source` (role status) says `Served from network` or `Served from service worker`; `sw-message` shows the message.
Mocking note: with the default `serviceWorkers: 'allow'`, a request answered by the worker is not seen by `page.route`. Use `browser.newContext({ serviceWorkers: 'block' })` to make `page.route` see every request (verified: the mocked body shows and every click says `Served from network`).

### 8. `/net-cors.html` (CORS)
Open it on `http://127.0.0.1:PORT` or on `http://localhost:PORT` (same server, two different origins). Page fetches the OTHER host name: `http://localhost:PORT/api/lab/net/cors?allow=0|1`. `origin` and `target` show the two origins. Query on the page: `?allow=1` asks the server to send `Access-Control-Allow-Origin` (it echoes the request `Origin`); `&preflight=1` adds header `x-lab-token`, which makes the browser send an `OPTIONS` request first (server answers `204` with `Access-Control-Allow-Headers: x-lab-token` only when `allow=1`).
Button `cors-fetch` ("Ask the other origin"). `cors-result` (role status): `CORS allowed: the page read the data: Hello across origins` or `CORS blocked: the browser did not let the page read the data`.
Facts: the server still receives the blocked request (see `/hits`: `cors`); only the browser hides the answer. `page.route` + `route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json })` can fake the allow header. Failed fetch looks the same for CORS, offline and abort (`TypeError`), so the page cannot tell them apart.

## Endpoint summary
`/products`, `/flaky`, `/suggest`, `/orders` (GET, POST), `/profile`, `/avatar.svg`, `/analytics` (GET, POST), `/cached`, `/cached-stats`, `/settings`, `/sw-data`, `/events`, `/cors` (GET, OPTIONS), `/ws` (WebSocket upgrade), `/hits`. All under `/api/lab/net`. Unknown paths under it return `404 {"error":"Not found"}`.
The WebSocket server is built into the lab (RFC 6455 text frames up to 65535 bytes, no extensions). It attaches to the HTTP server on the first request the lab sees, which is always the page load, so no change to `index.ts` was needed.

## Mutants (header `x-mutant: <id>`, or cookie `mutant=<id>`)
Each is caught by a mocked-response test of the named scenario. The same assertion passes without the mutant (proved in `lab-network.test.ts`).
| Id | Symptom | Scenario and assertion that catches it |
|---|---|---|
| `net-empty-state-missing` | empty list shows a blank page | `/net-products.html`, route products to `{items:[],page:1,pages:1,total:0}`; `expect(getByTestId('empty-state')).toHaveText('No products found')` |
| `net-error-not-shown` | 5xx is ignored, no banner | route products to status 500; `expect(getByRole('alert')).toBeVisible()` |
| `net-retry-does-nothing` | Retry sends no request | first call 500, then 200 with one item; click `retry-button`; `expect(getByTestId('product-item')).toHaveCount(1)` |
| `net-429-no-message` | 429 shows `Error 429: Could not load products.` | fulfill 429 with `retry-after: 9`; `expect(getByRole('alert')).toHaveText('Too many requests, try again in 9 seconds')` |
| `net-malformed-crash` | broken JSON leaves `Loading...` forever | fulfill 200 `application/json` with body `{`; `expect(getByRole('alert')).toHaveText('Something went wrong with the data')` |
| `net-pagination-wrong-page` | Next asks for page 3 on page 1 | wait for the request after clicking Next; `page` query is `2`; `expect(getByTestId('page-indicator')).toHaveText('Page 2 of 3')` |
| `net-offline-no-message` | offline shows nothing | `context.setOffline(true)`, click Search; `expect(getByRole('alert')).toHaveText('You are offline')` |
| `net-suggest-race` | older slow answer overwrites newer | `/net-suggestions.html`; route `q=a` to answer after 1200 ms with `Stale answer`, other queries at once with `Fresh answer`; type `a`, wait 450 ms, type `b`; after 1.5 s `expect(getByTestId('suggest-item')).toHaveText('Fresh answer')` |
| `net-duplicate-submit-allowed` | a second submit sends a second request | `/net-checkout.html`; delay the orders route 500 ms, click Place order then `form.requestSubmit()`; count of requests must be 1 |
| `net-payload-wrong` | body has `qty` instead of `quantity` | `/net-checkout.html`; `const req = page.waitForRequest('**/api/lab/net/orders')`; `expect((await req).postDataJSON()).toEqual({ name:'Sam', productId:2, quantity:2 })` |

## Subtopic map (topics-labs.json, Stage 19)
| Subtopic | Page / endpoint |
|---|---|
| s19-network-foundations: lifecycle, methods, URLs, headers, payloads, status, timing, HTTP failure vs network failure, request/response events | any page with `page.on('request'/'response')`; checkout (POST body, headers); products with `simulate=500` (HTTP failure) vs `route.abort()` / `setOffline` (network failure) |
| s19-routing-core: `page.route`, `context.route`, matching, fulfill, continue, abort, fetch, modify headers/payloads, handler order, `unroute`, scoped mocks | products, profile (`abort` analytics/image), checkout (`route.fetch()` and change body), `/hits` to prove unmocked calls still reach the app |
| s19-mock-scenarios: success, empty, delay, spinner, 500, retry, 401, 429, malformed, offline, suggestions, pagination | products (all states), flaky source, suggestions, checkout, profile; mutants above |
| s19-har: record, replay, update vs strict, sanitise | `/net-har.html`, `/api/lab/net/settings`, `/hits` |
| s19-websocket-sw-cors: WebSocket, service worker, CORS, cache, mocking limits | `/net-realtime.html` (WebSocket + SSE), `/net-sw.html`, `/net-cors.html`, `/cached` + `/cached-stats` on the profile page |
| s19-network-lab-apps: the 12 named states | success, empty, delayed, spinner, server error, retry, unauthorised, rate limit, malformed, offline, suggestions, pagination: all on `/net-products.html` and `/net-suggestions.html` |

## Playwright 1.63.0 API names verified in `node_modules/playwright-core/types/types.d.ts`
`page.route`, `page.unroute(url, handler?)`, `page.unrouteAll`, `context.route`, `context.unroute`, `route.fulfill`, `route.continue`, `route.abort`, `route.fetch`, `route.fallback`, `request.postDataJSON`, `request.resourceType`, `page.routeFromHAR(har, { url, update, updateContent, updateMode, notFound })` and `context.routeFromHAR`, `page.routeWebSocket(url, handler)` and `context.routeWebSocket` (`ws.send`, `ws.onMessage`), `context.setOffline`, `page.waitForRequest`, `page.waitForResponse`, `browser.newContext({ serviceWorkers: 'allow' | 'block', extraHTTPHeaders })`, `context.serviceWorkers()`. Exercised by `lab-network.test.ts`: page.route, page.unroute(url, handler), context.route, route.fulfill/continue/abort/fetch/fallback, request.postDataJSON, request.resourceType, page.routeFromHAR (update and replay), page.routeWebSocket, context.setOffline, page.waitForRequest, serviceWorkers allow and block. Listed in the typings but not exercised: page.unrouteAll, context.unroute, context.routeFromHAR, context.routeWebSocket, context.serviceWorkers().
