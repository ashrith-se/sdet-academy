> **Mission:** By the end you can read a raw HTTP message, explain the job of the common headers, build a JSON request that the server accepts, and write a small robot that completes a real checkout through the API.

**Hook:** The cart API answers `401`. You swear you sent the token. The fix is one word, `Bearer`, in one header. Headers are the "notes on the envelope" of every HTTP message; once you can read them, a huge class of mysterious failures turns into a two-minute fix.

## Concept 1: A message has a start line, headers and a body

Every HTTP message, request or response, has the same three parts:

```diagram
 REQUEST                                  RESPONSE
 POST /api/cart HTTP/1.1     <- start     HTTP/1.1 201 Created
 Host: localhost:4320                     Content-Type: application/json
 Authorization: Bearer abc123   <- headers  Cache-Control: no-store
 Content-Type: application/json
                             <- blank     <- blank line
 {"productId":1,"qty":2}     <- body      {"items":[...],"count":2}
```

> **Analogy:** A letter. The start line is the address and type of delivery; headers are the notes on the envelope ("fragile", "from Ann"); the body is the letter inside.

Useful headers:

| Header | Direction | Meaning |
|---|---|---|
| `Content-Type` | both | the format of the body (`application/json`, `text/html`) |
| `Accept` | request | the formats the client can read |
| `Authorization` | request | credentials, e.g. `Bearer <token>` |
| `Cookie` / `Set-Cookie` | request / response | cookies (next lesson) |
| `Cache-Control` | response | caching rules, e.g. `no-store` |
| `Location` | response | where a redirect points |

Header names are case-insensitive: `Content-Type` and `content-type` are the same.

{{exercise:s04-http-headers-parse-response}}

> **Common mistake:** Splitting a header line on every colon. Values like `Date: Mon, 01 Jan 2024 10:30:00 GMT` contain colons. Split at the first one.

{{check:s04-http-headers-bodies-quiz:q1}}

## Concept 2: Bodies are mostly JSON

A **request body** carries data to the server (the new order). A **response body** carries data back (the order that was created). Modern APIs speak **JSON** (JavaScript Object Notation), text such as `{"productId":1,"qty":2}`.

In JavaScript:
- `JSON.stringify(obj)` turns an object into JSON text for a request body.
- `await res.json()` reads a response body as an object.

Expected result of a real call, so you know what you are looking for:

```
GET /api/products?pageSize=2
-> 200   content-type: application/json; charset=utf-8   cache-control: no-store
   {"items":[{...},{...}],"total":24,"page":1,"pageSize":2}
```

{{exercise:s04-http-headers-peek}}

> **Try this:** In a terminal run `node -e "fetch('http://127.0.0.1:4320/health').then(r=>r.text()).then(console.log)"` while the practice app is running (`npm run dev`). You should see `{"ok":true,"app":"practice-app"}`.

## Concept 3: Sending the right headers

Two header mistakes cause most "my request is ignored" failures:

1. **Missing format:** a JSON body without `content-type: application/json` is often ignored by the server.
2. **Wrong auth format:** the practice app expects `Authorization: Bearer <token>` (the word Bearer, a space, then the token).

Status codes help you decide which mistake it is: `401` points at the credentials; `400` points at the body.

## Debug mission

{{exercise:s04-http-headers-cart-debug}}

> **Common mistake:** Fixing two bugs at once and not knowing which one mattered. Change one thing, run again, read the new status code.

{{check:s04-http-headers-bodies-quiz:q2}}

## Boss challenge

Bring it together: login, cart, order, and clean failure reports.

{{exercise:s04-http-headers-checkout-boss}}

## Check yourself

{{check:s04-http-headers-bodies-quiz:q6}}

Then finish the quiz below.

> **Interview connection:** "What do you check in an API test besides the status code?" A good answer: response headers where they matter (content type, caching), the body's fields and types, error messages for bad input, and behaviour with a missing or invalid token.

## What you just unlocked

You can read and write HTTP messages and drive an API from code. Next: **cookies, storage and authentication**, how a server remembers who you are.
