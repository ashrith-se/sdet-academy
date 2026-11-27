> **Mission:** By the end you can use the API to prepare data and log in, check the result in the page, and check the page's actions through the API.

**Time:** about 20 minutes. **Needs:** `s18-api-data-workflows` and `s09-auth-storage-state`.

## Hook

A UI test for "delete a ticket" needs a ticket first. The old test opens the form, types a title, clicks Create, and only then tests the delete. That is 15 steps for 1 idea. If the create form breaks, the delete test fails too, and nobody knows which feature is broken. Let the API prepare the data and keep the UI test short.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.request` | an API tool that shares cookies with the page |
| `request.storageState()` | the cookies of an API context, as data |
| `browser.newContext({ storageState })` | a new browser window that starts logged in |
| `page.getByTestId('who')` | find an element by its `data-testid` |
| `page.route(url, handler)` | catch requests of the page, for example to slow them |

The practice page for this lesson is `/lab-api-tickets.html`. It lists your tickets and has a form to create one. It uses the `session` cookie from the login, and sends no token.

## Concept 1: Create data with the API, check it in the page

```diagram
  test --API: POST /tickets--> server        (fast, no browser)
  test --browser: open page--> page shows the ticket row
```

First log in with the API and create the ticket. Then open the page and check one thing: the row is there.

```js
const created = await request.post('/api/v1/tickets', { data: { title: 'Made by the API' } });
const { id } = await created.json();
await page.goto('/lab-api-tickets.html');
await expect(page.getByTestId(`ticket-row-${id}`)).toContainText('Made by the API');
```

What does the page show? Expected result: the signed-in text `Signed in as user@example.test` and a row with the new id.

For the page to know you, it needs the login cookie. The next concept shows how.

> **Analogy:** A film crew builds the set (API) before the actor walks in (browser). The actor only plays the scene.

{{check:s18-api-ui-integration-quiz:q1}}

In plain English: build the data with the API. Use the page only to check what the user sees.

## Concept 2: Log in with the API, reuse the state in the browser

An API login sets the `session` cookie in the API context. A browser needs the same cookie. There are two ways.

1. **Copy it.** Take the cookies of the API context with `request.storageState()`. Start a browser context with them:

```js
const context = await browser.newContext({ baseURL, storageState: await request.storageState() });
const page = await context.newPage();
```

2. **Share it.** The tool `page.request` belongs to the page's own context. A login made with `page.request.post('/api/login', ...)` is already visible to the page.

```js
await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
await page.goto('/lab-api-tickets.html'); // already signed in
```

Both save the slow step of typing the login form. The login page itself still needs its own UI test, once.

If you make a browser context yourself, remember to close it: `await context.close()`. Contexts made by the test runner close on their own.

> **Common mistake:** Making the data with one login and opening the page with a different one. The page then shows the other user's tickets. The row is missing and the test fails.

{{exercise:s18-api-ui-integration-see}}

{{check:s18-api-ui-integration-quiz:q2}}

In plain English: the cookie is the login. Copy it, or use `page.request` and share it.

## Concept 3: Check a UI action through the API

A page can say "Ticket deleted" and still be wrong. The server is the source of truth. After a UI action, ask the API.

```js
await page.getByRole('button', { name: `Delete ticket ${id}` }).click();
await expect(page.getByText(`Ticket ${id} was deleted.`)).toBeVisible();   // wait for the page
const after = await page.request.get(`/api/v1/tickets/${id}`);
expect(after.status()).toBe(404);                                           // then ask the API
```

Notice the wait. The click returns at once. The delete request is still on its way. If you ask the API right away, the ticket may still exist. Wait for something the page shows, then ask.

The other direction works too. Create in the form, then call `GET /api/v1/tickets?q=<title>` to see it saved.

## Debug mission

A test deletes a ticket in the page and asks the API at once. The API still has the ticket. Add the wait.

{{exercise:s18-api-ui-integration-delete}}

Why it failed: the test read the API before the page finished its delete. The fix is a web-first check that waits for the confirmation message.

## Concept 4: What the UI must test, and who checks what

Not everything needs a browser. A good split:

| Question | Test with |
|---|---|
| Is the answer for a bad title a 422 with the right fields? | API |
| Is the list sorted and paged correctly? | API |
| Does the form show the message "Title must be 3 to 80 characters long"? | UI |
| Can a user click Create and see the new row? | UI |
| Did the click really save the ticket? | UI action, then API check |

**Use the UI for** what a user sees and does: labels, messages, buttons and the whole journey. **Use the API for** rules, data and edge cases. API tests are fast and exact. UI tests are slow, but they are the only ones that prove the page works.

This split is called **separation of duties**. Each test has one job. When something breaks, you know which layer failed.

Also use the API for **preconditions** (data a test needs) and **cleanup** (remove it at the end). The UI journey that you want to prove, for example "create a ticket", must still run through the page at least once.

> **Common mistake:** Testing every error code through the UI. Ten slow UI tests can usually be one UI test and nine API tests.

{{check:s18-api-ui-integration-quiz:q3}}

{{check:s18-api-ui-integration-quiz:q4}}

## Boss challenge

Create a ticket in the page and prove with the API that it was saved. Then prove that a bad title saves nothing.

{{exercise:s18-api-ui-integration-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you combine API and UI tests?" A good answer says: use the API for fast setup, login and cleanup. Use the UI for the journeys that a user sees. After a UI action, check the server state through the API. Add that you keep the UI suite small.

## What you just unlocked

You can make data and logins with the API, reuse them in the browser, and check the server after a UI action. Next you will apply everything to small API projects.
