> **Mission:** By the end you can name the first rule of security testing, explain login, access and session problems in plain words, and find them in short synthetic examples.

**Time:** about 18 minutes. **Needs:** `s04-auth-basics`, `s04-cookies-storage` and `s18-api-auth-authz`.

## The first rule: written permission

Read this before anything else.

> **Never test a system without written permission.** This is true even if you think it is harmless. It is true even if the system is your employer's. Ask the owner, and keep the answer in writing.

Here is why. A security check can lock accounts, fill logs, send alerts, slow a server or change real data. In many places, testing a system without permission is also against the law. "I only wanted to help" does not protect you.

What you may do on your own:

- Read and learn from the examples in this academy. All of them are synthetic (made up).
- Test the practice app that runs on your own computer.
- Test a system only when its owner gave you written permission that names what you may test.

The academy gives you no real target and no attack code. You learn to **notice** problems and **report** them. That is all.

In plain English: no written permission, no testing.

{{check:s21-security-login-access-quiz:q1}}

## Hook

A tester opens a shop's test site. She logs in as `user-a`. She then changes the number in the address bar from `/orders/101` to `/orders/102`. The page shows another person's order.

She did not break anything. She only read what the shop showed her. But the shop had a real security problem. In this lesson you learn to see problems like this one.

**Honest note:** this lesson has no code to run. All the examples are made up. You practise by reading short examples and answering questions.

## Concept 1: authentication and authorisation

First an example. You walk into an office building. At the door, a guard checks your badge. That check says who you are. Inside, your badge opens some rooms but not the server room.

Two ideas are in that story.

- **Authentication** means proving who you are. A login with an email and a password is authentication.
- **Authorisation** means checking what you may do. A normal user may see their own orders. Only an admin may see everyone's orders.

```diagram
 Request  -->  Who are you?      -->  What may you do?
               (authentication)       (authorisation)
               fail = 401             fail = 403
```

The status numbers help you read results. A `401` means "I do not know who you are". A `403` means "I know who you are, and you may not do this".

Here is a made-up reply from a shop test site. User `user-a` asked for an order that belongs to `user-b`.

```
GET /api/orders/102        (logged in as user-a)

HTTP/1.1 200 OK
{ "id": 102, "owner": "user-b@example.test", "total": 40 }
```

The reply says `200 OK`. It should say `403` or `404`. The site checked who asked, but it did not check whether the order belongs to that person. That is an authorisation problem.

> **Analogy:** authentication is the badge check at the door. Authorisation is the lock on each room.

> **Common mistake:** checking only that a user can log in. A good test also checks what a logged-in user must NOT be allowed to do.

In plain English: authentication asks "who are you?". Authorisation asks "what may you do?".

{{check:s21-security-login-access-quiz:q2}}

## Concept 2: good and weak login behaviour

A tester looks at how a login behaves. These are normal checks on a site you may test.

Look at two made-up error messages for a wrong login.

```
Message A:  "Wrong email or password."
Message B:  "No account exists for nobody@example.test."
```

Message B tells a stranger which emails have accounts. Message A says the same thing for every wrong try. Message A is safer.

Other things a tester notes:

- Does the site accept a one-letter password like `a`? Weak rules make guessing easy.
- Does the site slow down or lock an account after many wrong tries? Without it, a robot can guess forever.
- Does the password travel in the address, such as `/login?password=abc`? An address is saved in many places. A password must never be in one.

```diagram
 Weak                               Better
 /login?user=amy&password=abc       POST /login  (data in the body)
 message: "No account for amy"      message: "Wrong email or password."
 no limit on wrong tries            lock or slow down after a few tries
```

In plain English: a good login says little, accepts only strong passwords, and never puts a password in an address.

{{check:s21-security-login-access-quiz:q3}}

## Concept 3: input validation

**Input** is anything a user types or sends. **Validation** means the app checks the input before it uses it.

Example: a shop has a quantity box. A tester types `-5`. The shop accepts it and the total becomes negative.

```
POST /api/cart   { "productId": 3, "qty": -5 }

HTTP/1.1 200 OK
{ "total": -50 }
```

This should be refused with a `400` (bad request) and a clear message. The server must check the input. A check in the web page alone is not enough, because a request can be sent without the page.

What a tester tries, using safe and normal values:

- An empty value.
- A very long value.
- A negative number or a zero.
- Letters where a number should be.
- Special characters, such as quotes and angle brackets, to see whether the app shows them as plain text.

Security specialists test deeper kinds of bad input. As a tester, your job is to notice when the app accepts something it should refuse, and to report it.

> **Common mistake:** trusting a check in the page. Always ask: "What does the server do if the request skips the page?"

In plain English: the server must check every input. It must not trust the page.

{{check:s21-security-login-access-quiz:q4}}

## Concept 4: session handling

After a login, the site gives your browser a small token. A **session** is the time you stay logged in. The token proves you are still you. Often it is stored in a **cookie**, a small piece of data the browser keeps for a site.

A cookie can carry flags that protect it.

- `HttpOnly`: page scripts cannot read the cookie.
- `Secure`: the browser sends the cookie only over a protected connection (HTTPS).
- `SameSite`: limits when the cookie is sent from other sites.

Here is a made-up login reply.

```
HTTP/1.1 200 OK
Set-Cookie: session=abc123-synthetic

(no HttpOnly, no Secure, no SameSite)
```

The cookie has no flags. A tester would report it. A better reply looks like this.

```
Set-Cookie: session=abc123-synthetic; HttpOnly; Secure; SameSite=Lax
```

Other session checks:

- After you log out, does the old token stop working? It must.
- Does the session end after a long idle time?
- Does the token change after login? A new token for each login is safer.

```diagram
 Login --> token given --> use site --> Logout --> token must DIE
                                           (old token = 401)
```

In plain English: a session token is a key. Protect it with flags, and make it stop working when the user logs out.

{{check:s21-security-login-access-quiz:q5}}

## Concept 5: what a tester does and what a specialist does

Security work has levels.

| Who | Typical work |
|---|---|
| Tester | Checks that login, access rules and input checks behave as the requirements say. Notices simple problems and reports them with evidence. |
| Security specialist | Plans deep checks, such as a penetration test. Uses special tools. Works only under a written agreement. |

A **penetration test** is a planned and approved attempt to find weak points. It has written rules about what may be tested and when.

You do not need to be a specialist. You do need to know your limit. If you see something that looks serious, do not dig deeper on your own. Write what you saw, keep the evidence, and tell the right person.

In plain English: testers notice and report. Specialists test deeply, and only with a written agreement.

{{check:s21-security-login-access-quiz:q6}}

## Check yourself

Now do the quiz. It uses short, made-up replies and logs.

> **Interview connection:** "What security checks do you do as a tester?" A strong answer: "I check that logins refuse wrong users, that users cannot see each other's data, that the server validates input, and that cookies have the right flags. I only test with written permission, and I report serious findings to the owner or a security specialist."

## What you just unlocked

You know the permission rule, the difference between authentication and authorisation, and basic input and session checks. Next you learn about data that leaks, and how to handle secrets safely.
