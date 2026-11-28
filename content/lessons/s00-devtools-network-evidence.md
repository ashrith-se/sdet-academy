> **Mission:** By the end you can read a Network table and a cookie list. You can use them as evidence to find where a bug lives.

## Hook: the page that says "Please log in"

Mina clicks **Add to cart**. The page says "Please log in". She is already logged in. Is the server wrong? Is the cookie missing? She opens DevTools and reads two small tables. In one minute she knows. This lesson teaches you to read those two tables.

**How this lesson is practised:** the academy cannot open DevTools for you. So the puzzles paste the tables as plain text, the way DevTools would show them. You read the text and answer questions. In "Try it on your computer" boxes you can look at the real panels.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'api/cart'` (quotes) | Text |
| `401` (no quotes) | A number |
| `{ status: 404 }` | Labelled facts inside curly braces |
| `// note` | A note for humans |

## Concept 1: the Network table

Here is what the **Network** tab can show after you open a page. Each row is one request. A **request** is one question the browser sends to the server.

```diagram
 Name          Method  Status  Type        Time
 shop.html     GET     200     document    41 ms
 style.css     GET     200     stylesheet  12 ms
 api/products  GET     200     fetch       95 ms
 api/cart      POST    401     fetch       30 ms   (red row)
 favicon.ico   GET     404     other        5 ms   (red row)
```

Read it one column at a time:

- **Name** is the address that was asked for.
- **Method** is the kind of request. `GET` reads. `POST` sends something.
- **Status** is a number the server sends back. `200` means OK. `401` means "not allowed, log in first". `404` means "not found". `500` means "the server broke".
- **Time** is how long the answer took.

Red rows have a status of 400 or more. Not every red row matters. Here `favicon.ico` is only the small tab icon. The row that explains "Please log in" is `api/cart` with `401`.

> **Analogy:** The Network table is a receipt from a restaurant. Each line is one dish you asked for, and whether the kitchen could make it.

> **Try it on your computer:** if your practice app is running, open `http://127.0.0.1:4320/shop.html`. Press F12 and click **Network**. Reload the page with F5. Find the row called `shop.html` and read its status.

**In plain English:** each Network row is one request. The status number tells you if the server said yes.

{{check:s00-devtools-network-evidence-quiz:q1}}

## Concept 2: the headers and the response

Click one row. A side panel opens. Two parts help most:

- **Headers** show what was sent and what came back. Here you find the request address, the status, and the `Set-Cookie` line.
- **Response** shows the body. The body is the data the server sent. For `api/cart` it could be:

```json
{ "error": "Please log in" }
```

Now you have evidence in two places. The status is `401`. The body says "Please log in". They agree. The server really refused the request.

> **Common mistake:** reading only the red row name. Always read the status number and the response body too. They say why it failed.

**In plain English:** the table says which request failed. The Response part says what the server told you.

{{check:s00-devtools-network-evidence-quiz:q2}}

## Concept 3: the Application panel and cookies

The **Application** panel shows what the browser has stored. The most important part is **Cookies**. A cookie is a small named piece of text. The browser keeps it and sends it back with each request.

This is the cookie list for Mina's page:

```diagram
 Name     Value       HttpOnly  Secure
 theme    dark        no        no
```

There is no cookie called `session`. A logged-in user would have one. That is why the server answered `401`. The browser did not send a login cookie, so the server did not know who Mina was.

Look at the **HttpOnly** column. A cookie marked `HttpOnly` cannot be read by JavaScript on the page. That protects login cookies from being stolen. The same panel also shows **Local storage**. That is a second place where a page can keep small values, such as a token.

> **Analogy:** A cookie is a wristband at a festival. Show it at each gate and the guard lets you in. No wristband, no entry.

**In plain English:** the Application panel lists stored cookies. A missing login cookie explains a 401.

{{check:s00-devtools-network-evidence-quiz:q3}}

## Debug mission: which row explains the bug?

A teammate wrote a report about Mina's page, but looked at the wrong red row. Read the two tables in the starter and fix the report.

{{exercise:s00-devtools-network-evidence-debug}}

## Boss challenge: read the whole table

A longer table from a login and shop visit. No step-by-step help. You count, compare and name things from the evidence.

{{exercise:s00-devtools-network-evidence-boss}}

> **Interview connection:** "A test fails with a message about login. What do you check first in DevTools?" A good answer: open the Network tab and find the first request with a status of 400 or more. Read its response body. Then open the Application panel to see if the login cookie or token exists.

## What you just unlocked

You can read Network rows, status numbers, response bodies and cookie lists as evidence. Next you will write your first code in **the editor and Node.js**.
