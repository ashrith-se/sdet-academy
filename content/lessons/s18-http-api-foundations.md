> **Mission:** By the end you can read an API request and its answer, and predict the status code of a request before you send it.

**Time:** about 18 minutes. **Needs:** `s04-http-requests` and `s04-http-headers-bodies`.

## Hook

A teammate says: "The checkout button works, but the order is missing." You open the browser tools. The page sent a request to the server. The server answered with a number and some JSON. The button is fine. The answer was the problem. API testing means you read and check those answers directly, without the page.

## Code you will see

| Code | Plain meaning |
|---|---|
| `fetch(url, options)` | send a request and wait for the answer |
| `res.status` | the status code, for example `200` |
| `res.headers.get('location')` | read one header of the answer |
| `await res.json()` | read the body of the answer as JSON |
| `{ title: 'Hi' }` | an object: names with values |

In this stage the practice app has a ticket API. Its address starts with `http://127.0.0.1:4320/api/v1`. All data is made up and lives only in memory.

## Concept 1: What an API is, and what REST means

An **API** (Application Programming Interface) is a door that programs use to talk to a server. A web page uses it. A test can use it too.

Try this request. It needs no login:

```text
GET /api/v1/public/status
```

The server answers:

```json
{ "status": "ok", "version": "1.0" }
```

**REST** is a common way to design an API. The server offers **resources**. A resource is a thing, like a ticket. Each resource has an address (a URL path). You use a **method** to say what to do with it.

| Method | Meaning | Example |
|---|---|---|
| GET | read | `GET /api/v1/tickets/1001` |
| POST | create | `POST /api/v1/tickets` |
| PUT | replace the whole thing | `PUT /api/v1/tickets/1001` |
| PATCH | change some fields | `PATCH /api/v1/tickets/1001` |
| DELETE | remove | `DELETE /api/v1/tickets/1001` |

Every call has a **lifecycle**: you send a request, the server works, and the server sends one response.

```diagram
  test (client)                         server
      | --- request: GET /tickets/1001 --> |
      |        (method, path, headers)     |
      |                                    | finds ticket 1001
      | <-- response: 200 + JSON body ---- |
```

> **Analogy:** An API is a restaurant menu. The menu lists what you may order (resources and methods). You never walk into the kitchen.

{{check:s18-http-api-foundations-quiz:q1}}

In plain English: an API is a door for programs. A REST API shows things at addresses. You choose a method to act on them.

## Concept 2: Requests, responses, JSON and status codes

A request has four parts you will use often.

- **Path**: the address, like `/api/v1/tickets/1001`.
- **Query parameters**: extra choices after a `?`, like `?status=open&pageSize=2`.
- **Headers**: small labelled notes, like `Content-Type: application/json`.
- **Body**: the data you send, used with POST, PUT and PATCH.

The body is usually **JSON** (JavaScript Object Notation). It is text with objects `{ }`, lists `[ ]`, strings, numbers, `true`, `false` and `null`. Here is one ticket:

```json
{ "id": 1001, "title": "Cannot reset password", "status": "open", "tags": ["account", "login"] }
```

Two headers say what kind of data is used. `Content-Type` says what your body is. `Accept` says what answer you want. This API needs `Content-Type: application/json` when you send a body. Without it, the answer is `415`.

The answer starts with a **status code**. It is a number. The first digit gives the family.

| Family | Meaning | Examples in this API |
|---|---|---|
| 2xx | it worked | 200 OK, 201 Created, 204 No Content |
| 3xx | use your saved copy | 304 Not Modified |
| 4xx | the caller made a mistake | 400, 401, 403, 404, 409, 415, 422, 429 |
| 5xx | the server failed | 500 |

> **Common mistake:** Checking only that the answer "has a body". Always check the status code first. A 404 also has a body.

{{check:s18-http-api-foundations-quiz:q2}}

In plain English: the status code says how it went. The headers describe the data. The body holds the data.

## Concept 3: Safe methods and idempotency

Two ideas help you choose what to test.

- A method is **safe** when it only reads. GET is safe. It changes nothing.
- A method is **idempotent** when sending it twice gives the same result as sending it once. GET, PUT and DELETE are idempotent. POST is not.

Look at this example. You send `POST /tickets` with the title `Printer is on fire` two times. The first call gives `201`. The second call gives `409`, because the title already exists. The repeat did something different, so POST is not idempotent.

Now send the same `PUT` two times. Both give `200`, and the ticket is the same. A repeated PUT is harmless.

> **Analogy:** PUT is like setting a light switch to "on". Pressing it again changes nothing. POST is like adding a coin to a jar. Every press adds one more.

{{check:s18-http-api-foundations-quiz:q4}}

{{exercise:s18-http-api-foundations-repeat}}

In plain English: safe means "only reads". Idempotent means "a repeat changes nothing more".

## Concept 4: Cookies, tokens, who you are and what you may do

To use the ticket API you must log in first. The login call is `POST /api/login` with an email and a password. It answers with a **token**. A token is a long text that proves who you are.

```json
{ "token": "3f1c9a4e-..." }
```

You send the token in a header on later calls: `Authorization: Bearer <token>`. The login also sets a **cookie** named `session`. A cookie is a small note the server asks the client to send back. A browser does this by itself. Plain code must do it on purpose.

Two words are easy to mix up:

- **Authentication** (authn) asks "Who are you?" A missing or wrong token fails with `401`.
- **Authorisation** (authz) asks "May you do this?" A known user who is not allowed fails with `403`.

Example: the user reads the admin's ticket 2001. The server knows the user, so it is not 401. The user may not read it, so it answers `403`.

> **Analogy:** At a building door, 401 means "I do not know you". 403 means "I know you, but this room is not yours".

Synthetic accounts only: `user@example.test` with `Password123!`, and `admin@example.test` with `Admin123!`.

{{check:s18-http-api-foundations-quiz:q3}}

In plain English: 401 means "log in first". 403 means "you are logged in, but not allowed".

### API documents and the contract

An API **contract** is the written list of what the API promises: paths, methods, status codes and body shapes. Testers read it, and then check that the real API keeps the promises. A common format is **OpenAPI**. In this academy the contract is the lab document for the ticket API. A mismatch between the contract and the real answer is a bug to report.

## Debug mission

A helper function sends a new ticket. It gets status `415` every time. Find out what the request forgot.

{{exercise:s18-http-api-foundations-debug}}

Why it failed: `fetch` sends a string body as plain text. The server needs the header `Content-Type: application/json` to read it as JSON. A 415 always means "I cannot read this kind of body".

## Boss challenge

Predict five status codes. The hidden test sends the real requests. Your guesses must match the real answers.

{{exercise:s18-http-api-foundations-boss}}

## Check yourself

The end quiz has five questions. It uses answers from the real API.

> **Interview connection:** "What is the difference between 401 and 403?" A good answer says: 401 means not logged in or a bad token. 403 means logged in but not allowed. Then add one example. Another common question is "Which methods are idempotent?" Say GET, PUT and DELETE, and explain why POST is not.

## What you just unlocked

You can read an API request and answer, name the method and status family, and explain 401 versus 403. Next you will write these requests in a Playwright test with `APIRequestContext`.

This lesson practises everything on the local ticket API. The academy does not call any outside service.
