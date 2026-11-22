> **Mission:** By the end you can take a URL apart, choose the right HTTP method for an action, and read a status code well enough to say who is at fault, the client or the server.

**Hook:** The login test fails with "404 Not Found". The developer says the login page works fine. Who is right? Both: the test asked for the wrong thing in the wrong way, and the server politely said "I have nothing at that address". Once you can read the conversation between browser and server, such mysteries solve themselves.

## Concept 1: HTTP is ordering at a restaurant

**HTTP** (HyperText Transfer Protocol) is the conversation format between a **client** (your browser or test) and a **server**. The client sends a **request**, the server sends back one **response**. Then the conversation is over; each request stands alone.

> **Analogy:** HTTP is ordering at a restaurant. You (the client) tell the waiter what you want (the request). The kitchen (the server) answers with a dish or an apology (the response). The waiter does not remember you between orders unless you show your table number (that is what tokens and cookies are for, later).

```diagram
  CLIENT (browser / test)                    SERVER
       |                                       |
       |  GET /api/products?q=tea HTTP/1.1     |
       |  Host: localhost:4320                 |
       |  Accept: application/json             |
       | ------------------------------------> |   REQUEST
       |                                       |
       |  HTTP/1.1 200 OK                      |
       |  Content-Type: application/json       |
       |                                       |
       |  {"items":[...],"total":3}            |
       | <------------------------------------ |   RESPONSE
```

The request starts with a **method** (what to do), a **path** (what to do it to) and the HTTP version. The response starts with a **status code** (how it went).

## Concept 2: Anatomy of a URL

A **URL** (Uniform Resource Locator) is the address you give the waiter:

```diagram
  https://shop.example.test:8443/products/7?q=tea&page=2#reviews
  \___/   \_______________/ \__/ \________/ \__________/ \_____/
 protocol      host        port    path        query      fragment
```

- **protocol** (scheme): `http` or `https` (the encrypted version).
- **host**: which computer. `127.0.0.1` and `localhost` mean "this computer".
- **port**: which door on that computer. Omitted when it is the default (80 for http, 443 for https).
- **path**: which resource.
- **query**: extra parameters as `key=value` pairs separated by `&`. Spaces and special characters must be **encoded** (`coffee mug` becomes `coffee+mug`).
- **fragment** (`#reviews`): a place inside the page. It stays in the browser and is never sent to the server.

> **Common mistake:** Building query strings by gluing text together (`'?q=' + term`). A term like `a&b` breaks the URL. Use the `URL` class and `searchParams`, which encode for you.

{{exercise:s04-http-requests-url-parts}}

{{check:s04-http-requests-quiz:q1}}

## Concept 3: Methods say what you want to do

| Method | Meaning | Example | Changes data? |
|---|---|---|---|
| `GET` | read | list products | no |
| `POST` | create / perform an action | add to cart, log in | yes |
| `PUT` | replace a whole thing | replace a profile | yes |
| `PATCH` | change part of a thing | change a quantity | yes |
| `DELETE` | remove | remove from cart | yes |

> **Analogy:** GET is looking at the menu. POST is placing a new order. DELETE is cancelling one.

Why testers care: calling the right method on the right path is half of every API test. The practice app has `POST /api/login` but no `GET /api/login`, so asking with GET gets a 404.

{{check:s04-http-requests-quiz:q2}}

## Concept 4: Status codes tell you how it went

The first digit is the family:

| Family | Meaning | Examples |
|---|---|---|
| 1xx | informational | 100 Continue |
| 2xx | success | 200 OK, 201 Created, 204 No Content |
| 3xx | redirect | 301 Moved Permanently, 302 Found |
| 4xx | client error (you asked wrongly) | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 429 Too Many Requests |
| 5xx | server error (the kitchen failed) | 500 Internal Server Error, 503 Service Unavailable |

> **Analogy:** 404 is "we have no such dish". 401 is "show me your table card first". 403 is "this room is staff-only". 500 is "the kitchen is on fire, not your fault".

Good API tests check the status code **and** the body. A wrong password must be 401, not 200 with an error message hidden in the body.

{{exercise:s04-http-requests-status-meaning}}

{{check:s04-http-requests-quiz:q6}}

## Debug mission

Now a real conversation with the practice app. This runs `fetch` against the real server, not a fake.

{{exercise:s04-http-requests-login-debug}}

> **Common mistake:** Putting passwords in the URL (`?password=...`). URLs end up in logs and browser history. Credentials belong in the request body (or headers), over https in real life.

## Boss challenge

{{exercise:s04-http-requests-probe-boss}}

## Check yourself

{{check:s04-http-requests-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "What is the difference between 401 and 403?" A good answer: 401 means not authenticated (the server does not know who you are, e.g. missing or invalid token); 403 means authenticated but not allowed. Also expect "what status would you expect for creating a resource" (201) and "GET vs POST".

## What you just unlocked

You can read a URL, pick the method, and interpret status codes. Next: **headers and bodies**, the rest of the conversation.
