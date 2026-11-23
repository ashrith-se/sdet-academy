> **Mission:** By the end you can test different roles at the same time, check that logout and expired sessions work, and plan MFA tests safely.

**Time:** about 20 minutes. **Needs:** `s09-auth-storage-state`.

## Hook

A shop adds a new admin page. The developer tests it as an admin and it works. Nobody tests it as a normal user. A week later a customer finds the admin page and reads the list of all users. One missing test caused a real data leak.

## Code you will see

| Code | Plain meaning |
|---|---|
| role | a label such as `user` or `admin` that says what a person may do |
| `401` | the server does not know who you are |
| `403` | the server knows you, but you are not allowed |
| `context.clearCookies()` | remove all cookies, so the session is gone |
| `a && b` | true only when both `a` and `b` are true |

## Concept 1: Roles and role-based scenarios

A **role** says what a person may do. The practice app has two: `user` and `admin`. Role-based access means the same page shows different things to each role.

| Page | Admin sees | Normal user sees |
|---|---|---|
| `/admin.html` | a table of users | alert: `Access denied: admins only` |
| `/account.html` | `Role: admin` and an `Open admin panel` link | `Role: user` and no link |

Test each role. The best way is one context per role, logged in with the API. Two contexts also work for **multi-user workflows**, where two people act at the same time, for example a customer places an order and an admin looks at it.

```diagram
  context 1: admin  --> /admin.html --> table of users
  context 2: user   --> /admin.html --> "Access denied: admins only"
```

> **Analogy:** a building has a staff door and a front door. The guard checks every badge. A test must try the staff door with a visitor badge. It must also try it with a staff badge.

{{check:s09-auth-roles-sessions-quiz:q1}}

{{exercise:s09-auth-roles-sessions-two-roles}}

{{check:s09-auth-roles-sessions-quiz:q2}}

{{check:s09-auth-roles-sessions-quiz:q6}}

In plain English: test every role. Use one context for each person.

## Concept 2: Role-based access in the API

The page hides things. The API must also refuse. Tests should check both. A hidden link is not protection. A person can type the address or call the API directly.

For the admin list there are three people to check:

| Who | Request | Correct answer |
|---|---|---|
| admin | `GET /api/admin/users` with the admin token | 200 and a list |
| normal user | the same call with the user token | 403 |
| visitor | the same call with no token | 401 |

A **test robot** is a small program that makes these requests and reports passed or failed. If a defect lets normal users in, your robot must fail.

{{exercise:s09-auth-roles-sessions-admin-robot}}

In plain English: the server must refuse, not only the page.

## Concept 3: Expired sessions and logout

A **session** is the time while the server remembers you. It ends when you log out or when it expires. Two questions to test:

1. After logout, does the old cookie or token stop working?
2. When a session expires, does the app ask for a login again?

The practice app does not expire sessions by time. But an expired session is just a request with no valid proof. So a test can remove the cookie and reload:

```js
await context.clearCookies();
await page.reload();
// the admin page now says: Please sign in first
```

For logout, the check must use the OLD token after logout, and expect `401`. If the robot checks only that the logout call worked, it stays green when logout is broken.

> **Common mistake:** a test that cannot fail. Always ask: "What bug would turn this test red?"

{{check:s09-auth-roles-sessions-quiz:q4}}

{{exercise:s09-auth-roles-sessions-logout-robot}}

In plain English: after logout, the old proof must stop working. Test that with the old proof.

## Concept 4: MFA test strategies

**MFA** (multi-factor authentication) asks for a second proof, such as a code from a phone. The practice app has no MFA. So this part is explained with text and a quiz only.

A test cannot read your phone. Safe ways in a **test environment**:

- Switch MFA off for one special test user. Only in the test system.
- Give a test account a known secret. A helper makes the current code in the test.
- Replace the SMS or email service with a fake. The test reads the code from the fake.

Never weaken MFA in production. Never use real people's accounts.

{{check:s09-auth-roles-sessions-quiz:q5}}

## Check yourself

The quiz has six questions.

> **Interview connection:** "How do you test role-based access?" A good answer has four parts. Keep one saved login per role. Use one context per person. Check both the page and the API. Test that every role that must be refused really is refused. It also covers logout and expired sessions.

## What you just unlocked

You can test who may do what, and check that sessions end. Next you will change the browser's world: place, language, screen and network.
