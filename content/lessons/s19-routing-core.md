> **Mission:** By the end you can catch a request with `page.route`, then answer it, change it, block it or let it go. You can also keep a mock from touching other calls.

**Time:** about 20 minutes. **Needs:** `s19-network-foundations`. Every tool in this lesson exists in Playwright 1.63.0, the version this academy uses. You can check that yourself: see "Check that a tool exists" below.

## Hook

A tester wants to check the "no products" screen. The real server always has products. Asking a developer to empty the database is slow. There is a faster way: stand between the page and the server, and give the page your own answer. That is **routing**.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.route(glob, handler)` | catch every request of this page that matches `glob` |
| `context.route(glob, handler)` | the same, for every page of the context |
| `route.fulfill({ ... })` | answer the request yourself |
| `route.continue({ ... })` | let the request go to the server, maybe changed |
| `route.abort()` | make the request fail |
| `route.fetch()` | send the request and get the real answer back to change it |
| `page.unroute(glob, handler)` | remove a handler |

## Concept 1: Catch a request and fulfill it

A **route** is a rule: "when a request matches this pattern, run my function". The pattern is a **glob**: a URL with `*` as a wildcard. `**` matches any number of folders. `*` matches any text without a slash.

```js
await page.route('**/api/lab/net/products*', (route) =>
  route.fulfill({ json: { items: [{ id: 99, name: 'Mock Pen', price: 3 }], page: 1, pages: 1, total: 1, q: '' } }),
);
await page.goto('/net-products.html');
// The page shows: Mock Pen - $3
```

`route.fulfill` sends your answer. The real server never sees this call. You can prove that with the counter at `/api/lab/net/hits`. Its number for `products` does not grow.

The glob must match the **whole** URL, with its query. The page asks for `/api/lab/net/products?page=1&q=`. So `**/products` does not match, but `**/products*` does.

```diagram
  page.route('**/api/lab/net/products*', handler)

  /api/lab/net/products?page=1&q=   -> matches
  /api/lab/net/products              -> matches
  /api/lab/net/profile               -> no match, goes to the server
```

> **Analogy:** `page.route` is a post office clerk with a list. When a letter has a matching address, the clerk writes the reply. Other letters go on to the real shop.

> **Common mistake:** setting the route AFTER `page.goto`. The page has already sent its calls. Set the route first, then open the page.

**Scope.** `page.route` covers one page. `context.route` covers all pages in the context, including new tabs. Use the smallest scope that works. A mock that is too wide can hide real bugs.

{{exercise:s19-routing-core-fulfill}}

In plain English: a route catches matching requests, and `fulfill` writes the reply.

## Concept 2: Continue, abort and fetch

`fulfill` is not the only choice. A route handler must do exactly one of these:

| Action | What it does | Use it when |
|---|---|---|
| `route.fulfill()` | answers with your data | you want a fixed answer |
| `route.continue()` | sends the request to the server | you want the real answer, maybe with a changed request |
| `route.abort()` | makes the request fail | you want a network failure, or to block a call |
| `route.fetch()` | sends the request and gives you the real response | you want the real answer, but with one change |

Change a request and let it go on:

```js
await page.route('**/api/lab/net/orders', (route) =>
  route.continue({ headers: { ...route.request().headers(), 'x-test-run': 'yes' } }),
);
```

The server now gets the extra header `x-test-run`. You can also give `postData` to change the body.

Change a real answer, using `fetch`:

```js
await page.route('**/api/lab/net/products*', async (route) => {
  const response = await route.fetch();          // the real answer
  const json = await response.json();
  json.items[0].name = 'Edited Notebook';        // one change
  await route.fulfill({ response, json });       // send the changed answer
});
// The first product now reads: Edited Notebook - $5
```

This keeps the other real data. It is the safest way to mock, because the rest of the answer stays real.

Use `route.abort()` to block things the test does not care about. The profile page sends analytics. A test can block it. The page then shows `Analytics was blocked. The page still works.`

{{check:s19-routing-core-quiz:q1}}

{{check:s19-routing-core-quiz:q2}}

In plain English: fulfill answers, continue passes on, abort cuts, fetch lets you change the real answer.

## Concept 3: Order, removing and keeping a mock small

Many routes can match one request. Playwright asks the **last** route first. Think of a pile of plates: you take the top plate.

```diagram
  page.route('**/api/lab/net/**',    blockAll)   <- added first
  page.route('**/api/lab/net/products*', mockList)   <- added last

  products call -> mockList runs first (last added wins)
  profile call  -> mockList does not match -> blockAll runs
```

So put the broad rule first and the specific rule after it. If a handler wants to hand the request to the next rule, it calls `route.fallback()`.

To remove a mock, use `page.unroute(glob, handler)`. Give it the same function you gave to `page.route`. Keep the function in a variable so you can do this.

**Keep a mock small.** A route on `**/api/**` also catches `/api/flags`. The lab pages read their planted bugs from `/api/flags`. A broad mock breaks that call. Use `**/api/lab/net/**`, or call `route.fallback()` for calls you do not want.

You can prove a mock is small. Call `/api/lab/net/hits` before and after. Calls that you did not mock still grow. Calls that you did mock do not.

> **Common mistake:** a glob so wide that it catches calls the test never meant to change. The test then passes for the wrong reason.

{{check:s19-routing-core-quiz:q3}}

In plain English: the last route wins, so put the broad one first. Keep each mock small.

### Check that a tool exists

Do not only believe a lesson. Ask the object in your own test. A method has the type `function`:

```js
console.log(typeof page.route);        // function
console.log(typeof page.routeFromHAR); // function
console.log(typeof page.fly);          // undefined
```

Expected output: `function`, `function` and `undefined`. `fly` is made up, so the answer is `undefined`. You can also search the file `node_modules/playwright-core/types/types.d.ts`. The command `npx playwright --version` prints `Version 1.63.0`. The lesson `s19-mock-more-statuses` has a small exercise for this check.

{{check:s19-routing-core-quiz:q-gap1}}

## Debug mission

{{exercise:s19-routing-core-debug}}

The block route was added last, so it ran first. It answered the products call with a 500 and the mock never ran. Add the broad route first.

## Boss challenge

{{exercise:s19-routing-core-boss}}

## Check yourself

{{check:s19-routing-core-quiz:q4}}

The end quiz has five questions.

> **Interview connection:** "When do you use `route.fetch()` instead of `route.fulfill()`?" A good answer says: `fetch` gets the real response first, so you can change one part and keep the rest real. A plain `fulfill` is a full fake. Also expect: "How do you stop a mock from affecting other calls?" Say: use a narrow glob, set the route before `goto`, and remove it with `unroute` when done.

## What you just unlocked

You can use every route action and you know how handlers are ordered. Next you will use them to test the states of a real page: empty, error, retry, slow and offline.
