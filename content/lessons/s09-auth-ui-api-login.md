> **Mission:** By the end you can log in through the page and through the API, explain cookies and tokens, and write a test that guards the login door.

**Time:** about 18 minutes. **Needs:** `s09-cookies-storage` and `locators-login`.

## Hook

A team has 40 tests that need a signed-in user. Each test fills the login form first. That takes 3 seconds, so the login alone costs two minutes. One day the login page changes. All 40 tests fail, but only the login page is broken.

The fix: test the login page once. Let all other tests sign in the fast way.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.request.post(url, { data })` | send a POST request without opening a page |
| `response.ok()` | true when the status is 200 to 299 |
| `response.status()` | the status number, for example 200 or 401 |
| `fetch(url, { headers })` | the plain Node way to send a request |
| `Bearer abc` | the word `Bearer`, a space, then the token |

## Concept 1: UI login

A **UI login** drives the real login page. You fill the fields and press the button, like a person.

```js
await page.goto('/login.html');
await page.getByLabel('Email').fill('user@example.test');
await page.getByLabel('Password').fill('Password123!');
await page.getByRole('button', { name: 'Login' }).click();
await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
```

Result: the page shows `Welcome, user@example.test`. The server also sets a `session` cookie, and the page saves a `token` in sessionStorage.

Use UI login in **one test** that checks the login page itself. It is slow and it depends on the page design.

> **Analogy:** UI login is like walking through the front door and showing your ticket. API login is like a staff member who calls the guard and gets you in.

{{check:s09-auth-ui-api-login-quiz:q1}}

In plain English: UI login is the slow, real way. Keep it for testing the login page.

## Concept 2: API login

An **API** (application programming interface) is a way for programs to talk to the server. An **API login** sends the email and password directly to `/api/login`. There is no page.

```js
const login = await page.request.post('/api/login', {
  data: { email: 'user@example.test', password: 'Password123!' },
});
// login.status() is 200
```

The server answers with a token and a `Set-Cookie` header. Because the call went through `page.request`, the cookie is stored in the context of the page. The next `page.goto('/account.html')` is already signed in.

```diagram
  page.request.post('/api/login') -> server
        <- { token } + Set-Cookie: session=...
  context stores the cookie
  page.goto('/account.html') -> sends the cookie -> "Signed in as ..."
```

Without a browser, plain `fetch` works too. It returns the token, and you use it yourself.

{{exercise:s09-auth-ui-api-login-api-login}}

{{check:s09-auth-ui-api-login-quiz:q2}}

> **Common mistake:** putting real passwords in test code. The practice app uses made-up accounts. In real projects, read passwords from environment variables.

In plain English: API login skips the page. It is fast and does not break when the design changes.

## Concept 3: Cookies and tokens

A login gives you proof of who you are. The practice app gives it in two forms:

| Proof | Where it lives | Who sends it |
|---|---|---|
| Session **cookie** | in the context's cookie jar (HttpOnly) | the browser, by itself |
| **Token** | in the answer body, and in sessionStorage on the login page | your code, in a header |

For the token the header looks like this:

```
Authorization: Bearer <token>
```

`/api/me` accepts either proof. It answers `{ email, role }`. A wrong or missing proof gives `401`, which means "I do not know who you are".

> **Common mistake:** sending only the token and forgetting the word `Bearer`. The server then answers 401 for a good token.

{{check:s09-auth-ui-api-login-quiz:q3}}

{{exercise:s09-auth-ui-api-login-bearer}}

In plain English: a cookie travels by itself. A token needs your code to send it.

## Mini boss

Guard the door. A good test checks that the right person gets in and the wrong person does not. The academy runs your test against broken copies of the login to prove it.

{{exercise:s09-auth-ui-api-login-guard}}

## Check yourself

The quiz has five questions.

> **Interview connection:** "How do you handle login in a large UI suite?" A good answer says: test the login page in its own tests, and sign in with the API or saved state everywhere else. Secrets come from environment variables.

## What you just unlocked

You can sign in the fast way. Next you will save a signed-in state to a file and reuse it, and learn why that file must never be committed.
