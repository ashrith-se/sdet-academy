> **Mission:** By the end you can read a raw HTTP request and response, use status codes to decide whose fault a problem is, and trace exactly which requests a page load makes, against a real server running on your own computer.

## Hook: the page that loaded half-way

A teammate says "the login page is broken: it appears, but it is plain black-on-white and the button does nothing." Nothing crashed. The HTML arrived, but the stylesheet and the script did not. If you can read the conversation between browser and server, this takes thirty seconds to diagnose. If you cannot, it takes an afternoon.

This lesson is different from the earlier terminal lessons: your code makes **real HTTP requests** to the practice app that the academy runs on your computer (`127.0.0.1` only, never the internet).

## Concept 1: the request and the response

HTTP is a strict text conversation. The client sends a **request**, the server sends one **response**.

```diagram
 REQUEST                                   RESPONSE
 GET /login.html HTTP/1.1                  HTTP/1.1 200 OK
 Host: localhost:4320                      Content-Type: text/html; charset=utf-8
 Accept: text/html                         Cache-Control: no-store
                                           <blank line>
 <blank line, no body for GET>             <!doctype html><html>...
 ---------------------------------------   ---------------------------------------
 method  path        version               version  status  reason
 headers (name: value)                     headers
 optional body                             body
```

- **Method** says what you want to do: `GET` read, `POST` send data to create something, `PUT`/`PATCH` update, `DELETE` remove.
- **Headers** are labelled facts about the message: `Content-Type` (what the body is), `Authorization` (who you are), `Cookie`.
- The **status code** is a number summarising the outcome.

| Family | Meaning | Examples |
|---|---|---|
| 1xx | informational | 101 |
| 2xx | success | 200 OK, 201 Created, 204 No Content |
| 3xx | redirect | 301 Moved Permanently, 302 Found, 304 Not Modified |
| 4xx | client error (**your request** is wrong) | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found |
| 5xx | server error (**the server** failed) | 500 Internal Server Error, 503 Service Unavailable |

> **Analogy:** Ordering by post. The request is your order form (what, from where, who you are). The response is the parcel with a delivery note: "delivered" (200), "moved, try this address" (301), "wrong address on your form" (404), "warehouse fire" (500).

{{exercise:s00-web-http-response}}

{{check:s00-web-http-quiz:q2}}

Now a status-code detective story:

{{exercise:s00-web-http-status-debug}}

> **Common mistake:** Reading 4xx and 5xx as the same. 4xx says "fix the request", 5xx says "the server is in trouble". In bug reports this decides who looks at it first.

## Concept 2: talking to a real server with fetch

JavaScript has a built-in function for HTTP, `fetch`. It is **asynchronous**: it returns a **Promise** (a "ticket" for an answer that arrives later), so you write `await` in front of it inside an `async` function.

```js
const res = await fetch('http://127.0.0.1:4320/health');
console.log(res.status);              // 200
console.log(await res.json());        // { ok: true, app: 'practice-app' }
```

- `res.status` is the number, `res.ok` is true for 2xx.
- `res.headers.get('content-type')` reads a header.
- `await res.json()` parses a JSON body; `await res.text()` returns the raw text.
- `fetch` only **throws** when the network fails (server not running, DNS error). A 404 is a normal response: check `res.status`.

> **Common mistake:** Forgetting `await`, so you print `Promise { <pending> }` instead of the data. We study async properly soon; for now: every `fetch(...)`, `res.json()` and `res.text()` needs `await`.

{{exercise:s00-web-http-probe}}

## Concept 3: the life of a page load

What really happens when you open `/login.html`:

```diagram
 1. GET /login.html ............... 200  HTML arrives
                  |
                  | browser reads the HTML top to bottom
                  v
 2. GET /style.css ................ 200  looks (CSS)
 3. GET /login.js ................. 200  behaviour (JavaScript)
                  |
                  v
 4. browser builds the DOM, applies CSS, runs the JavaScript;
    the script may then call the API:  POST /api/login ...
```

So one visible page is **several** requests. This is why a test must wait for the page to be ready, and why a failing sub-request (a 404 stylesheet, a 500 API call) can break a page whose HTML looked fine. Your future Playwright tests will read exactly these facts from the browser.

You met the roles earlier: **HTML** is structure, **CSS** is style, **JavaScript** is behaviour. Frontend code (in the browser) calls **backend** endpoints (on the server) for data, usually as JSON.

{{check:s00-web-http-quiz:q4}}

## Boss challenge

Write your own mini "network tab": load a page, discover its stylesheets and scripts in document order, fetch each one and report all statuses. It must cope with pages that do not exist.

{{exercise:s00-web-http-boss}}

## Check yourself

The quiz uses request lines, status codes and a "half-loaded page" scenario.

## Interview connection

> **Interview connection:** "What is the difference between 401, 403 and 404, and why does it matter for testing?" A good answer: 401 means not authenticated (no or bad credentials), 403 means authenticated but not allowed, 404 means no such resource. In tests you assert the exact status for both happy paths and unauthorised or missing cases, because each reveals a different kind of bug.

## What you just unlocked

You can read raw HTTP, classify status codes, call a real server with `fetch`, and explain a page load request by request. Next: seeing all of this yourself in the browser's DevTools, and getting comfortable in your code editor.
