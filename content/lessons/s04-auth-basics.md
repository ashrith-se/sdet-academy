> **Mission:** By the end you can explain how a login gives you a token, call a protected API with it, and choose between 401 and 403.

**Hook:** The new checkout test passes locally and fails in CI with 401 on the very first protected call. Another test of the same suite passes a *normal* user into an admin page and gets 403. Two different numbers, two different problems. This lesson makes the difference obvious for good.

## Concept 1: Who are you, and what may you do?

Two ideas that people constantly mix up:

- **Authentication** ("authn"): proving *who you are*. Logging in.
- **Authorization** ("authz"): deciding *what you may do*. Can this person open the admin page?

> **Analogy:** At a club the bouncer first checks your ID (authentication). Then you are allowed into the lounge but not into the staff room (authorization). Being turned away at the door because you have no ID is 401. Being stopped at the staff room because you are not staff is 403.

```diagram
 request --> [ Who are you? ] --no--> 401 Unauthorized
                  | yes
                  v
            [ May you do this? ] --no--> 403 Forbidden
                  | yes
                  v
               200 OK (do the work)
```

## Concept 2: Login produces a token you show again and again

HTTP is forgetful, so after login the server gives you something to show on every later request:

1. `POST /api/login` with email and password. The server checks them.
2. The answer contains a **token**, a long random string that stands for your session.
3. You send it on every protected call: `Authorization: Bearer <token>`. ("Bearer" means "whoever bears this token".)
4. The server looks the token up and knows who you are.

Expected output on the practice app, so you can compare:

```
POST /api/login {"email":"user@example.test","password":"Password123!"}   -> 200 {"token":"<a long random id>"}
GET  /api/me     Authorization: Bearer <that id>                           -> 200 {"email":"user@example.test"}
GET  /api/me     (no header)                                               -> 401 {"error":"Unauthorized"}
```

Other designs exist (session cookies, OAuth, basic auth). The idea is the same: prove who you are once, then show a credential after that.

> **Common mistake:** Treating the token like harmless text. Anyone holding it IS you. Never print it in test logs, put it in a URL or commit it.

{{exercise:s04-auth-basics-who-am-i}}

{{check:s04-auth-basics-quiz:q3}}

## Concept 3: Reading failures

| What you see | What it usually means | First thing to check |
|---|---|---|
| 401, no token sent | not authenticated | did the test log in first? |
| 401, token sent | token wrong, expired or malformed | print what you send; format `Bearer <token>` |
| 403 | authenticated but not allowed | which role does this user have? |
| 200 with a wrong password | the server is broken (security bug) | file a defect |

Good auth tests are **negative** as well as positive: wrong password, no token, bad token, wrong role.

{{check:s04-auth-basics-quiz:q2}}

## Debug mission

{{exercise:s04-auth-basics-token-debug}}

> **Common mistake:** Blaming the server first. A 401 usually means your request is wrong. Print what you send before filing anything.

## Boss challenge

{{exercise:s04-auth-basics-authorize-boss}}

## Check yourself

{{check:s04-auth-basics-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "How would you test a login feature?" A good answer: test a valid login, a wrong password, an unknown user and empty fields. Check the error message text. Try protected pages without a session. Test token expiry and logout. Check the difference between 401 and 403. Use fake accounts and keep secrets out of the repository.

## What you just unlocked

You can call protected APIs and explain the difference between 401 and 403. That finishes the HTTP part of Stage 4. Next: **how the browser itself works**, navigation, tabs, frames and screen sizes.
