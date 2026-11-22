> **Mission:** By the end you can explain the difference between cookies, localStorage and sessionStorage, read and write cookie headers, and find where a real app keeps its login token.

**Hook:** The test logs in, opens a second tab for the order page, and is suddenly asked to log in again. A teammate says "the login is flaky". It is not flaky at all: the app keeps the token in a place that belongs to *one tab*. Knowing where an app remembers things explains many "random" logouts.

## Concept 1: Cookies, the table card

Remember the restaurant? The waiter forgets you between orders. A **cookie** is a small note the server hands you (`Set-Cookie`) that your browser then shows automatically with every later request (`Cookie`).

```diagram
 1. login ---------------------------------------> server
 2. <---------------  Set-Cookie: session=abc123; HttpOnly; Secure
 3. next request, automatically:
    GET /orders  Cookie: session=abc123 -------------> server
 4. server looks up "abc123" -> knows who you are
```

> **Analogy:** A cookie is your table number card. The waiter does not remember your face, but when you hold up the card on every visit they know exactly which table (session) you are.

A cookie is `name=value` plus **attributes**:

| Attribute | Effect |
|---|---|
| `Path=/` | which URLs it applies to |
| `Max-Age=3600` / `Expires=...` | when it dies (neither means "until the browser closes") |
| `HttpOnly` | page scripts cannot read it (protects against stolen sessions) |
| `Secure` | only sent over https |
| `SameSite=Lax` | not sent on most cross-site requests (protects against forged requests) |

The browser sends all matching cookies in **one** header: `Cookie: theme=dark; lang=en`.

{{exercise:s04-cookies-storage-parse-cookies}}

> **Common mistake:** Splitting `name=value` with `split('=')`. Values (tokens, base64) can contain `=`. Use the first `=` only.

{{check:s04-cookies-storage-quiz:q3}}

## Concept 2: localStorage and sessionStorage, the drawers in the browser

Besides cookies, browsers offer two small key-value drawers that scripts can use. Neither is sent to the server automatically.

| | Cookie | localStorage | sessionStorage |
|---|---|---|---|
| Sent to server automatically | yes | no | no |
| Survives closing the browser | if it has an expiry | yes | no |
| Shared between tabs | yes | yes | **no, one tab only** |
| Readable by page scripts | not if HttpOnly | yes | yes |
| Typical use | session id | theme, preferences | per-tab temporary state |

> **Analogy:** A cookie is a note on your jacket that every receptionist reads. localStorage is a locker at the gym. It stays after you leave. sessionStorage is a tray you carry around the building. It is gone when you leave. Nobody else's tray has your things on it.

Honest note about our practice app: it does **not** use cookies. After login it receives `{ token }` as JSON, then saves it with `sessionStorage.setItem('token', ...)` and sends `Authorization: Bearer ...` itself. The cookie exercises that parse text work on the *format* of cookies; the inspection exercise below checks the real app.

{{exercise:s04-cookies-storage-where-to-keep}}

{{exercise:s04-cookies-storage-inspect}}

> **Try this:** Open the practice app login page, log in, press F12, then Application (or Storage) and look under Session Storage. You will see the `token` key. Open the same page in a new tab: the drawer is empty.

## Concept 3: Security of what you store

- Cookies without `HttpOnly` can be read by any script on the page. That includes a harmful script.
- Scripts on the page can always read localStorage and sessionStorage.
- Never log tokens or put them in URLs.
- In tests, use **synthetic** credentials only, and treat saved login state files like passwords: do not commit them.

## Debug mission

{{exercise:s04-cookies-storage-session-debug}}

## Boss challenge

{{exercise:s04-cookies-storage-set-cookie-boss}}

## Check yourself

{{check:s04-cookies-storage-quiz:q2}}

Then finish the quiz below.

> **Interview connection:** "Where would you store a session and why?" A good answer: keep the session id in a cookie that the server sets. Use HttpOnly, Secure and SameSite, so scripts cannot read it and the browser sends it by itself. Use localStorage only for harmless settings. In test automation, reuse saved storage state, so you do not log in through the page each time.

## What you just unlocked

You can decode cookie headers, pick the right storage, and locate a real app's token. Next: **authentication basics**, proving who you are.
