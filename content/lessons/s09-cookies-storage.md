> **Mission:** By the end you can read, set and clear cookies and storage in a Playwright test, and use seeded state to check how the page behaves.

**Time:** about 18 minutes. **Needs:** `s09-browser-context-page`. Background on what cookies are: `s04-cookies-storage`.

## Hook

A test checks the dark theme. It opens the page, finds the theme select, picks `Dark`, and then checks the page. It takes five steps. The real question is only "does the page use a saved dark theme?" You can ask that directly: save the value first, then look. This lesson shows how.

## Code you will see

| Code | Plain meaning |
|---|---|
| `context.cookies()` | a list of every cookie in this context |
| `context.addCookies([...])` | put cookies into the context |
| `context.clearCookies()` | remove all cookies of the context |
| `page.evaluate(() => ...)` | run a small piece of JavaScript inside the page |
| `localStorage.setItem('k', 'v')` | save the value `v` under the key `k` |

## Concept 1: Cookies

A **cookie** is a small note that the server gives the browser. The browser sends it back with later requests. The practice app sets a cookie called `session` when you log in. It also sets a cookie called `consent` when you press `Accept cookies`.

Read the cookies of a context like this:

```js
const cookies = await context.cookies();
// [ { name: 'session', value: 'abc123', httpOnly: true, path: '/', ... } ]
```

Each cookie is an object. It has a `name`, a `value` and flags such as `httpOnly`.

The `session` cookie is **HttpOnly**. That means scripts in the page cannot read it. So `document.cookie` does not list it. This protects it from stolen sessions. `context.cookies()` asks the browser itself, so it sees the cookie.

> **Analogy:** `document.cookie` is a guest looking through a window. `context.cookies()` is the building manager with the master key.

```diagram
  page.evaluate(() => document.cookie)  ->  "consent=yes"
  context.cookies()                     ->  session (HttpOnly), consent
```

{{check:s09-cookies-storage-quiz:q1}}

{{exercise:s09-cookies-storage-http-only}}

In plain English: a cookie is a note the browser keeps. The context can read all of them.

## Concept 2: localStorage and sessionStorage

These are two small drawers inside the page. Your test can reach them with `page.evaluate`.

```js
await page.evaluate(() => localStorage.setItem('theme', 'dark'));
const value = await page.evaluate(() => localStorage.getItem('theme'));
// value is 'dark'
```

- **localStorage** is saved for the whole site. It stays for later visits of the same context.
- **sessionStorage** is private to one tab. It is gone when the tab closes.

Only the first line in the example saves something. The page does not notice. Reload the page to let its own script read the saved value again.

> **Common mistake:** setting a value and expecting the open page to change. Reload, or use `context.addInitScript` to write the value before the page scripts start.

> **Try this:** Open the practice account page in your own browser. Press F12 and open Application, then Local Storage. Change the theme and watch the key `theme` appear.

{{check:s09-cookies-storage-quiz:q2}}

In plain English: localStorage is a locker for the whole site. sessionStorage is a tray for one tab.

## Concept 3: Inspect, set and clear state

You now have three actions for every kind of state:

| Action | Cookies | localStorage |
|---|---|---|
| Inspect | `await context.cookies()` | `await page.evaluate(() => localStorage.getItem('theme'))` |
| Set | `await context.addCookies([...])` | `await page.evaluate(() => localStorage.setItem('theme', 'dark'))` |
| Clear | `await context.clearCookies()` | `await page.evaluate(() => localStorage.clear())` |

To add a cookie you give a `name`, a `value` and either a `url` or a `domain` with a `path`:

```js
await context.addCookies([
  { name: 'consent', value: 'yes', url: 'http://127.0.0.1:4320' },
]);
```

The seeded cookie is a real cookie. The page cannot tell that a test made it.

**Seeding** means setting the state yourself before the page needs it. The test is then short and checks one idea: "given this saved value, the page behaves like this".

{{exercise:s09-cookies-storage-seed-theme}}

{{check:s09-cookies-storage-quiz:q4}}

{{check:s09-cookies-storage-quiz:q5}}

In plain English: seed the state, then assert what the page does.

## Concept 4: What a server really sends

A browser follows two rules for cookies. It stores the `Set-Cookie` header from a response. It sends the stored value back in the `Cookie` header. You can do the same in plain code. This helps you test an API without any browser.

```js
const login = await fetch(base + '/api/login', { method: 'POST', /* ... */ });
const setCookie = login.headers.getSetCookie()[0];  // 'session=abc; Path=/; HttpOnly; SameSite=Lax'
```

`getSetCookie()` returns a list of all `Set-Cookie` headers. Take the first part before `;` and send it as `Cookie: session=abc`.

> **Common mistake:** committing a file that holds a real session cookie. A cookie is a key to the account. Keep such values in temporary files only. You will see more about this in the next lessons.

## Mini boss

Play the browser in plain code. Send the cookie back with the right header name.

{{exercise:s09-cookies-storage-send-cookie}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you set up test state quickly?" A good answer says: seed cookies or storage directly, or log in with the API. Then the test checks one behaviour. It also notes that HttpOnly cookies are visible through the context but not through the page.

## What you just unlocked

You can inspect and seed cookies and storage. Next you will log in through the UI and through the API, and save the result for later.
