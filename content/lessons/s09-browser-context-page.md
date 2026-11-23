> **Mission:** By the end you can explain browser, context and page, open two tabs that share a login, and prove that two contexts do not share cookies.

**Time:** about 15 minutes. **Needs:** the login lesson `locators-login`.

## Hook

A teammate writes a test. It logs in, then opens a second tab for the order page. The second tab asks for a login again. "The login is flaky!" they say.

It is not flaky. The second tab was opened the wrong way. By the end of this lesson you will know why, and you will fix it.

## Code you will see

| Code | Plain meaning |
|---|---|
| `await` | wait for this step to finish before the next line |
| `browser` | the browser program that Playwright started |
| `browser.newContext()` | a new private profile, like a fresh browser window with nothing saved |
| `context.newPage()` | a new tab inside that profile |
| `try { ... } finally { ... }` | run the `finally` part even when something fails |

## Concept 1: Browser, context and page

Think of a real browser. You can have one normal window and one private window. They do not share logins. Each window can have many tabs.

Playwright uses three words for this:

- A **browser** is the program, for example Chromium. It starts once.
- A **context** (the word is BrowserContext in the docs) is one private profile inside the browser. It has its own cookies and its own saved data.
- A **page** is one tab inside a context.

```diagram
 Browser (one program)
 |
 +-- Context A  (cookies A, storage A)
 |     +-- Page 1 (tab)
 |     +-- Page 2 (tab)
 |
 +-- Context B  (cookies B, storage B)
       +-- Page 3 (tab)
```

> **Analogy:** The browser is a building. A context is one locked flat. A page is one room in the flat. Rooms in the same flat share the kitchen. Another flat has its own kitchen.

Playwright's test runner gives each test its own fresh context by default. The `page` you get in `test('...', async ({ page }) => ...)` is already a tab in that new context. That is why tests do not leak into each other.

In plain English: browser is the program, context is a private profile, page is a tab.

{{check:s09-browser-context-page-quiz:q1}}

## Concept 2: Pages and tabs

Open a second tab for the same user. Use the context that already holds the login:

```js
const secondTab = await page.context().newPage();
await secondTab.goto('/account.html');
```

The second tab shows `Signed in as user@example.test`. It shares the cookie of the first tab.

Now see the mistake from the hook:

```js
const secondTab = await browser.newPage();   // wrong for this goal
```

`browser.newPage()` starts a new context, then opens a page in it. The new context has no cookies. The page shows `You are not signed in`.

> **Common mistake:** using `browser.newPage()` when you want a second tab of the same user. Use `context.newPage()` instead.

{{check:s09-browser-context-page-quiz:q2}}

{{exercise:s09-browser-context-page-tabs}}

In plain English: a tab that should share the login must be opened from the same context.

## Concept 3: Context isolation

Isolation means that two things cannot see each other. Two contexts are isolated. Context A accepts cookies on the practice site. Context B asks the same site and finds nothing.

```diagram
  Context A: Accept cookies  -> cookie "consent" stored in A
  Context B: (did nothing)   -> B's cookie jar is empty

  A.cookies()  -> [ consent ]
  B.cookies()  -> [ ]
```

You can prove this in a test. Ask each context for its cookies with `await context.cookies()`. It returns a list. An empty list has length 0.

Isolation is useful. You can test two users at the same moment. You can test "a guest sees less than a member" without logging in and out.

{{exercise:s09-browser-context-page-two-contexts}}

{{check:s09-browser-context-page-quiz:q3}}

In plain English: each context has its own cookie jar, so users in different contexts never meet.

## Concept 4: Lifecycle and cleanup

The test runner makes the default `page` and `context` for you, and it closes them for you. When you call `browser.newContext()` yourself, you must close it yourself.

```js
const context = await browser.newContext();
try {
  const page = await context.newPage();
  // ... test steps ...
} finally {
  await context.close();   // always runs
}
```

Why `finally`? If a step throws an error, the rest of the code is skipped. The `finally` part still runs. So the context is closed even when the test fails.

> **Common mistake:** closing the context at the end of the test only. When an assertion fails above it, the close line never runs.

{{check:s09-browser-context-page-quiz:q4}}

## Mini boss

Two contexts, two roles: a signed-in user and a guest. The guest page must say `You are not signed in`. Log in with the API so the user context gets the session cookie.

{{exercise:s09-browser-context-page-two-users}}

## Check yourself

Finish with the quiz. It has five questions.

> **Interview connection:** "What is the difference between a browser, a context and a page in Playwright?" A good answer says: the browser is the process, a context is an isolated profile with its own cookies and storage, and a page is a tab. It also says that tests use one fresh context each, so they stay independent.

## What you just unlocked

You can open tabs the right way, prove two contexts are separate, and clean up. Next you will look inside the cookie jar and the storage drawers.
