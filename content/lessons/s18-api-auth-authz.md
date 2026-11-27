> **Mission:** By the end you can test four ways to log in, explain the difference between 401 and 403, and check what each role may do.

**Time:** about 20 minutes. **Needs:** `s18-api-assertions-validation` and `s09-auth-ui-api-login`.

## Hook

A new teammate adds a ticket screen for managers. The screen works. Nobody tests the API behind it. A normal user then types the address of an admin ticket into a script and reads it. The screen was safe. The API was open. Security checks belong on the API, because anyone can call it directly.

## Code you will see

| Code | Plain meaning |
|---|---|
| `Authorization: Bearer <token>` | a header that carries a token |
| `Authorization: Basic <text>` | a header that carries a name and a password, as base64 text |
| `X-API-Key: <key>` | a header that carries a fixed secret key |
| `btoa('demo:demo-pass')` | turn text into base64 text |

All accounts and keys here are made up for practice. In real projects, secrets come from environment variables. They never sit in test code.

## Concept 1: Four ways to prove who you are

Here are four ways. Each one is a different header or cookie.

| Way | How the caller sends it | Practice route |
|---|---|---|
| Bearer token | `Authorization: Bearer <token>` | `GET /api/v1/tickets` |
| Cookie | the `session` cookie from the login | `GET /api/v1/tickets` |
| API key | `X-API-Key: academy-demo-key` | `GET /api/v1/auth-demo/api-key` |
| Basic | `Authorization: Basic base64("demo:demo-pass")` | `GET /api/v1/auth-demo/basic` |

A **bearer token** is a text you get from the login call. Whoever "bears" (carries) it is let in. A **cookie** is the same proof, sent by the browser or by `request` on its own. An **API key** is one fixed secret for a program, not a person. **Basic** sends a name and a password with every request, in base64. Base64 is only a way to write text. It is not secret.

Example answers:

```text
GET /api/v1/auth-demo/api-key  with X-API-Key: academy-demo-key  ->  200 { "ok": true, "method": "api-key" }
GET /api/v1/auth-demo/api-key  with X-API-Key: wrong             ->  401 { "code": "INVALID_API_KEY" }
```

In Playwright, set a header on a request with `headers: { 'X-API-Key': '...' }`. For Basic you can also give `httpCredentials: { username, password }` when you make a context.

> **Analogy:** A bearer token is a cinema ticket. Whoever holds it gets in. Basic is showing your ID card at every door.

{{check:s18-api-auth-authz-quiz:q1}}

{{exercise:s18-api-auth-authz-methods}}

In plain English: there are four proofs. Each is a header or cookie. Wrong or missing proof gives 401.

## Concept 2: Getting, reusing and losing a token

The steps are always the same:

1. **Get** a token: `POST /api/login` with an email and password. The answer holds `{ "token": "..." }`.
2. **Reuse** it. Log in once and send the token on many requests. Do not log in again for every call. It is slow and it wastes time.
3. **Lose** it. A token can end. In this API there is no timer. The token stops working after `POST /api/logout`, or after the server is reset.

So you cannot test "the token expires after 30 minutes" here. You can test the same idea: use a token after logout and expect `401`.

An **invalid token** is a token that the server does not know. It can be missing, changed or made up. Every one gives 401:

```js
const res = await request.get('/api/v1/tickets', { headers: { Authorization: 'Bearer not-a-real-token' } });
// res.status() is 401
```

> **Common mistake:** Putting a real password in a test file. Use only the synthetic accounts of the academy. Real projects keep secrets in environment variables.

{{check:s18-api-auth-authz-quiz:q2}}

In plain English: log in once, reuse the token, and test that a dead or made-up token gets 401.

## Concept 3: 401 or 403, and roles

Two answers look alike but mean different things.

| Status | Meaning | Example |
|---|---|---|
| 401 Unauthorized | the server does not know who you are | no token, wrong token |
| 403 Forbidden | the server knows you, but you may not do this | a user reads an admin ticket |

The first idea is called **authentication**. It answers "Who are you?" The second idea is **authorisation**. It answers "May you do this?"

A **role** is a group of permissions. There are two roles: `user` and `admin`. The user sees only their own 6 tickets. The admin sees all 9 and may change or delete any ticket.

Here are the rules for the user on tickets that belong to other people:

- Reading ticket 2001: `403`.
- Deleting ticket 2003: `403`.
- A ticket that does not exist, like 9999: `404`. The server checks if it exists first.

> **Analogy:** 401 is a guard saying "I do not know you". 403 is the guard saying "I know you, but this room is not yours".

{{check:s18-api-auth-authz-quiz:q3}}

## Debug mission

A test expects `401` for a user who reads the admin's ticket. The test fails. Fix it. Remember what each number means.

{{exercise:s18-api-auth-authz-forbidden}}

Why it failed: the user is logged in, so the server knows them. The right answer is `403 FORBIDDEN`. A 401 would mean the login was missing.

## Concept 4: The role matrix

A **matrix** lists every role against every action. It is the best way to cover authorisation. Each row is one test.

| Who | GET another's ticket | PATCH another's ticket | DELETE another's ticket |
|---|---|---|---|
| nobody | 401 | 401 | 401 |
| user | 403 | 403 | 403 |
| admin | 200 | 200 | 204 |

Write the matrix as a list of rows in your test. Then use one loop to run all rows. When someone adds a new rule, you add a row.

Each row needs a clean start. Reset first, then log in as the role. Make the context for each role yourself, so that cookies of one role never leak into another.

{{check:s18-api-auth-authz-quiz:q4}}

## Boss challenge

Fill in the missing statuses of the matrix. Three planted bugs hide in the API. Your table must catch them.

{{exercise:s18-api-auth-authz-matrix}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you test authorisation in an API?" A good answer says: build a matrix of roles and actions, test each row including "no login", and check both the status code and that the data did not change. Mention 401 versus 403 and that tests use made-up accounts.

## What you just unlocked

You can test all four login types, a dead token and the 401/403 matrix. Next you will chain requests into a full create, read, update and delete workflow, with cleanup.
