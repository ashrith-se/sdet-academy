> **Mission:** By the end you can find leaked data in a made-up log, URL or error page. You can also keep secrets out of test code and explain what testers and security specialists each do.

**Time:** about 18 minutes. **Needs:** `s21-security-login-access` and `s13-environments-secrets`.

## Remember the first rule

**Never test a system without written permission.** Everything in this lesson is made up. You read examples. You do not point anything at a real system.

## Hook

A teammate pastes a failing log into the team chat. The log has a line with a real customer's email and a password. Now thirty people have seen it, and the chat keeps it for years.

Nobody attacked anything. The leak came from a normal log. Leaks like this are common, and a tester can find them.

**Honest note:** this lesson has no code to run. It is practised with made-up examples and quiz questions. The academy never gives a page a shell, and it never connects to a real target.

## Concept 1: sensitive-data exposure

**Sensitive data** is information that can hurt a person or an organization if others see it. Examples are passwords, tokens, card numbers, health details and private emails.

**Exposure** means the data shows up where it should not. Look at four common places.

**1. An address.** A token in the query string (the part after `?`) is saved in browser history and server logs.

```
https://shop.example.test/reset?token=tok_synthetic_8841
```

**2. A log line.**

```
2026-11-28 10:02:11 INFO  login ok user=amy@example.test password=Pa55word-synthetic
```

**3. An error page.**

```
HTTP/1.1 500 Internal Server Error
Error: connect failed at db.js:41
  at connect (C:\app\src\db.js:41:9)
  host=db-internal.example.test password=db-synthetic-1
```

This error shows a file path, a server name and a password. An error page for users should say only "Something went wrong" and an error number.

**4. A reply with too much.**

```
GET /api/me   -->   { "name": "Amy", "email": "amy@example.test",
                      "passwordHash": "9f8e...", "role": "user" }
```

The page needs the name only. A password hash should never leave the server.

```diagram
 Where data leaks:   address  |  logs  |  error pages  |  replies
 What to ask:        "Does this show more than the person needs?"
```

> **Analogy:** a leak is like a note with a password on a window. The door lock is fine, but anyone who walks by can read the note.

In plain English: look at addresses, logs, error pages and replies. If they show more than needed, report it.

{{check:s21-security-data-secrets-quiz:q1}}

## Concept 2: find the problem in a transcript

Practise on a made-up page response. Read slowly and ask what is shown.

```
HTTP/1.1 200 OK
Server: ExampleServer/2.3.1-debug
Set-Cookie: session=s_synthetic_77
X-Debug-User: admin@example.test
Content-Type: application/json

{ "orders": [ { "id": 7, "card": "4111111111111111" } ] }
```

Here are four things to note.

- A card number is shown in full. A shop should show only the last four digits.
- A header named `X-Debug-User` shows an internal account.
- The server name has an exact version and `debug`. That helps a stranger plan.
- The cookie has no protection flags (see the last lesson).

You do not need to know how to attack any of this. You only need to notice and report it with evidence.

> **Common mistake:** looking only at the page on the screen. Leaks often sit in headers, in the network tab and in the logs.

In plain English: read the whole reply, including headers. Ask what a stranger could learn.

{{check:s21-security-data-secrets-quiz:q2}}

## Concept 3: safe secrets and synthetic data

A **secret** is a value that gives access: a password, a token or an API key. A secret in your code is a leak waiting to happen. Code is copied, shared and stored in history.

Rules for testers:

- Never put a real secret in test code, in a screenshot, or in a bug report.
- Keep secrets in environment variables or a secrets store. You met this in Stage 13.
- Keep `.env` files out of Git. List them in `.gitignore`.
- If a secret leaks, tell the owner at once. They must change it. Deleting it from the code is not enough, because Git keeps history.
- Use **synthetic data**. This means made-up data that looks real but belongs to nobody, such as `user@example.test` and `Password123!`.

Why made-up data is safer: real customer data in a test can leak, and it breaks privacy law. Made-up data cannot hurt anyone.

Here is a safe way to read a password in a test, and a bad way.

```
Bad:   const password = 'Pa55word-from-real-account';
Good:  const password = process.env.TEST_PASSWORD;
```

Masking also helps. To **mask** a value means to hide most of it, for example `Pa5*********`. Logs and reports should mask secrets.

```diagram
 Test code  -->  reads secret from environment  -->  logs show  ****
 Git keeps no secret      reports keep no secret
```

In plain English: keep secrets out of code, logs and reports, and use made-up data in tests.

{{check:s21-security-data-secrets-quiz:q3}}

## Concept 4: safe reporting of what you find

You found a leak in a log. How do you report it safely?

1. Write what you saw and where. Name the file or the address.
2. Write the steps so the owner can see it again.
3. **Mask the secret** in your report. Write `password=****`, not the real value.
4. Send it to the owner or security team, not to a big chat.
5. Do not keep a copy of real data.

A good report line: "On the order page reply, the field `card` shows 16 digits. Expected: the last four digits only. Evidence: screenshot with the number masked."

> **Common mistake:** pasting the leaked secret into the bug report. That spreads the leak one more time.

In plain English: report the problem, but hide the secret in the report.

{{check:s21-security-data-secrets-quiz:q4}}

## Concept 5: security testing concepts

Here are the words you will hear.

| Word | Meaning |
|---|---|
| Vulnerability | A weak point that someone could misuse |
| Threat | Someone or something that could misuse it |
| Risk | How likely it is and how bad it would be |
| Penetration test | A planned, approved attempt to find weak points |
| Security scan | A tool that checks code or a site for known problems |

A tester's checklist for normal work:

- Login and logout work as the requirements say.
- Users cannot see each other's data.
- The server refuses bad input.
- Cookies have flags.
- No secret appears in addresses, logs or error pages.

A specialist goes further. They model threats, run scans and plan penetration tests. They always work under a written agreement.

A project may also use the **OWASP Top 10**. This is a public list of the most common web problems. Read it to learn the names. Do not use it as permission to test anything.

In plain English: testers check the basics and report. Specialists plan deep checks under written rules.

{{check:s21-security-data-secrets-quiz:q5}}

## Check yourself

One more question, then the quiz. It uses short, made-up logs and replies.

{{check:s21-security-data-secrets-quiz:q6}}

> **Interview connection:** "How do you handle secrets and test data?" A strong answer: "Secrets stay in environment variables or a secrets store, never in code or reports. I use synthetic data. If I find a leak, I mask the value, report it to the owner, and I do not test any system without written permission."

## What you just unlocked

You can find leaks in addresses, logs, error pages and replies. You can keep secrets safe and report problems without spreading them. Next you meet performance and reliability.
