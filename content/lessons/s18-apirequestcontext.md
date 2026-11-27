> **Mission:** By the end you can send the five request types with Playwright, read the answer, and close what you opened.

**Time:** about 20 minutes. **Needs:** `s18-http-api-foundations` and `s06-first-test`.

## Hook

A form test takes 12 seconds. It opens a page, types, clicks and waits. All it really needs is one ticket in the system. A single API call makes that ticket in 50 milliseconds. Playwright has a tool for this. It sends requests without any browser. The tool is called `APIRequestContext`.

## Code you will see

| Code | Plain meaning |
|---|---|
| `async ({ request }) => { ... }` | a test that asks Playwright for the `request` tool |
| `await request.get('/path')` | send a GET request and wait for the answer |
| `res.status()` | the status code of the answer |
| `await res.json()` | the body of the answer, read as JSON |
| `expect(a).toBe(b)` | fail the test when `a` is not `b` |

## Concept 1: The request fixture, five methods and query parameters

A **fixture** is a ready-made tool that Playwright gives to your test. The `request` fixture is an **APIRequestContext**. It sends HTTP requests and keeps cookies between them.

```js
test('the API is up', async ({ request }) => {
  const res = await request.get('/api/v1/public/status');
  expect(res.status()).toBe(200);
});
```

The path starts with `/`. The test config holds a **baseURL**. Playwright puts the two together, so you never repeat the server address.

There is one method for each HTTP verb:

| Call | Does |
|---|---|
| `request.get(path)` | read |
| `request.post(path, { data })` | create |
| `request.put(path, { data })` | replace |
| `request.patch(path, { data })` | change some fields |
| `request.delete(path)` | remove |

Add **query parameters** with a `params` object. Playwright writes the `?` part for you:

```js
await request.get('/api/v1/tickets', { params: { status: 'open', pageSize: 2 } });
// sends GET /api/v1/tickets?status=open&pageSize=2
```

> **Analogy:** `request` is a telephone that already knows the server's number. You only say what you want.

{{check:s18-apirequestcontext-quiz:q1}}

{{exercise:s18-apirequestcontext-params}}

In plain English: the `request` tool sends requests without a browser. `params` builds the part after the `?`.

## Concept 2: Headers, login, JSON bodies and forms

**Headers** go in a `headers` object. For a JSON body use the `data` option. Playwright turns your object into JSON and adds `Content-Type: application/json` for you.

```js
const login = await request.post('/api/login', {
  data: { email: 'user@example.test', password: 'Password123!' },
});
const { token } = await login.json();

const res = await request.get('/api/v1/tickets', {
  headers: { Authorization: `Bearer ${token}` },
});
```

You do not always need the header. The login call also sets the `session` cookie. The same `request` keeps that cookie. Later calls in the same test are logged in without extra work.

Now two body types the ticket API does **not** accept: forms and multipart (file upload style) bodies. Try one:

```js
const res = await request.post('/api/v1/tickets', { form: { title: 'From a form' } });
// res.status() is 415, and the body is:
// { "error": "Send the body as application/json", "code": "UNSUPPORTED_MEDIA_TYPE" }
```

The `form` option sends an HTML-form style body. The `multipart` option sends a body with parts, used for file uploads. This API supports neither. The academy has no upload endpoint in the API. The file lab pages practise upload and download in the browser. The 415 answer is still a useful lesson: a rejected body is a normal answer you can test.

> **Common mistake:** Sending `data: JSON.stringify({...})` and forgetting the header. A string body has no JSON label. Give an object to `data` and let Playwright add the header.

{{check:s18-apirequestcontext-quiz:q2}}

In plain English: use `data` for JSON, `headers` for notes, and the login cookie stays in `request`.

## Concept 3: Reading the answer

The answer is an `APIResponse`. These are the calls you will use:

| Call | Gives | Example result |
|---|---|---|
| `res.status()` | the status code | `201` |
| `res.ok()` | `true` for 200 to 299 | `true` |
| `res.headers()` | all headers, names in lowercase | `{ 'content-type': 'application/json; charset=utf-8', ... }` |
| `await res.json()` | the body as an object | `{ id: 3001, title: '...' }` |
| `await res.text()` | the body as plain text | `'{"id":3001,...}'` |

Note the round brackets. `status` and `ok` are functions. `res.status` without `()` is a function object, not a number.

`json()` and `text()` take time, so they need `await`.

```js
const res = await request.post('/api/v1/tickets', { data: { title: 'Write the tests' } });
console.log(res.status());              // 201
console.log(res.headers()['location']); // /api/v1/tickets/3001
console.log((await res.json()).title);  // Write the tests
```

> **Common mistake:** A missing `await` before `res.json()`. You get a Promise (a value that arrives later), not the data. Then `ticket.title` is `undefined`.

{{check:s18-apirequestcontext-quiz:q3}}

In plain English: `status()` and `headers()` are quick. `json()` and `text()` need `await`.

## Concept 4: Your own context, cleanup and helpers

The `request` fixture is made and closed for you. Sometimes you need another one, for example a second user. Make it with `playwright.request.newContext`:

```js
test('two users', async ({ playwright, baseURL }) => {
  const admin = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { 'X-Request-Id': 'run-1' } });
  try {
    const res = await admin.get('/api/v1/public/status');
    expect(res.headers()['x-request-id']).toBe('run-1');
  } finally {
    await admin.dispose();
  }
});
```

- `extraHTTPHeaders` adds the same headers to every request of that context. The server answers with the same `X-Request-Id` value. This helps you find a request in server logs.
- `dispose()` closes the context and frees its memory. You must do it for contexts you make yourself. Put it in `finally`, so it runs after an error too.

For the shared setup, put `baseURL` and `extraHTTPHeaders` in `playwright.config` under `use`. Then every `request` fixture has them. A **helper** is a small function you write once, like `createApi`, and call from many tests.

{{check:s18-apirequestcontext-quiz:q4}}

In plain English: the fixture closes itself. A context you make yourself needs `dispose()` in `finally`.

## Debug mission

A test creates a ticket. The status check passes, but the title is `undefined`. Find the missing word.

{{exercise:s18-apirequestcontext-debug}}

Why it failed: `res.json()` gives a Promise. Without `await`, the test reads `title` from the Promise, which has none.

## Boss challenge

Finish a helper that makes a context with a base address and a request id, and always closes it.

{{exercise:s18-apirequestcontext-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "Why test an API with Playwright's request instead of the browser?" A good answer says: it is much faster, it needs no page, and it can prepare or check data. Add that you still test the UI for what the user sees. A second likely question: "What do you do after creating your own context?" Answer: dispose it, in `finally`.

## What you just unlocked

You can send requests, add parameters, headers and JSON, read answers, and manage contexts. Next you will write strong checks: schemas, errors, paging and boundary values.
