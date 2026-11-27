> **Mission:** By the end you can test a small API project from start to end: sign-up and login, search, cart and order, and a ticket CRUD.

**Time:** about 20 minutes. **Needs:** `s18-api-ui-integration`.

## Hook

A team ships a shop API. Each endpoint has a unit test. Nobody tests the whole trip: sign up, log in, search, fill the cart, place an order. On launch day the cart count is off by one, and the order total does not match the cart. Project tests follow the trip a real customer takes. This lesson gives you three small projects. They run on the practice API.

## Code you will see

| Code | Plain meaning |
|---|---|
| `request.post('/api/signup', { data })` | send a sign-up |
| `request.get('/api/products', { params: { q: 'lamp' } })` | search the shop |
| `request.post('/api/cart', { data: { productId: 1, qty: 2 } })` | add to the cart |
| `expect(res.status()).toBe(400)` | the status must be 400 |

All data is made up. The practice API keeps it in memory, and `POST /__reset` brings it back to the start.

## Concept 1: Project 1, registration and login

Two routes, two jobs.

| Route | Good input | Answer |
|---|---|---|
| `POST /api/signup` | `{ name, email, terms: true }` | 201 with `{ id, name, plan }`; `plan` is `free` when you send none |
| `POST /api/signup` | empty name, bad email, no terms | 400 with `{ errors: { name, email, terms } }` |
| `POST /api/login` | right email and password | 200 with `{ token }` |
| `POST /api/login` | wrong password | 401 with `{ error: "Invalid email or password" }` |

A good project test covers the happy path **and** each bad input. Here is a bad sign-up and what the test expects:

```js
const res = await request.post('/api/signup', { data: { name: '', email: 'nope', terms: false } });
// res.status() is 400
// body: { errors: { name: 'Name is required', email: 'Enter a valid email', terms: 'You must accept the terms' } }
```

Honest limit: sign-up in this practice API does not create a new login account. It checks the fields and answers with an id. The accounts that can log in are the two synthetic ones: `user@example.test` and `admin@example.test`. So the project tests sign-up and login as two separate features.

> **Analogy:** The sign-up is the registration desk. The login is the door. In this practice building, the desk only checks your form. It does not make you a new key.

{{check:s18-api-projects-quiz:q1}}

{{exercise:s18-api-projects-signup}}

In plain English: test the good case and every bad field. Check both the status and the message.

## Concept 2: Project 2, catalogue and search

`GET /api/products` lists the shop. It has 24 products and works without a login.

| Parameter | Meaning | Example |
|---|---|---|
| `q` | words in the product name | `q=lamp` |
| `category` | `books`, `gadgets`, `toys` or `garden` | `category=books` |
| `page`, `pageSize` | paging, size 1 to 50, default 10 | `pageSize=50` |

The answer is `{ items, total, page, pageSize }`. For `q=lamp` the answer holds one item, `Headless Lamp`, and `total` is 1.

Test these ideas:

- A search finds what it should (and only that).
- A search with no match gives `items: []` and `total: 0`.
- A category filter returns only that category.
- `GET /api/products/<id>` gives one product, and an unknown id gives 404.

> **Common mistake:** Using the wrong name for a query parameter. An unknown parameter is usually ignored without an error. The API then returns everything. Check the exact name in the contract, and check `total`, not only the status.

{{check:s18-api-projects-quiz:q2}}

## Debug mission

The test searches for `lamp` and gets all 24 products. Fix it.

{{exercise:s18-api-projects-search}}

Why it failed: the API reads the search text from `q`. The test sent `query`. The API ignored it and returned the full list. A test that checks `total` shows this at once.

## Concept 3: Project 3, cart and order

The cart and order routes need a login.

```diagram
  POST /api/cart {productId, qty}  -> 201 cart: items, count, total
  GET  /api/cart                   -> the same cart
  POST /api/orders                 -> 201 order {id, total, status: "Placed"}
                                      (400 "Cart is empty" when nothing is in the cart)
  GET  /api/orders                 -> the history of the user
```

Rules to check:

- `count` is the sum of all quantities.
- `total` is the sum of price times quantity, rounded to cents. Example: 2 x 12.50 + 9.99 = 34.99.
- The order total equals the cart total at the time of the order.
- After the order, the cart is empty.
- The history shows the same total as the order.

Always reset before the test. Orders are kept in memory and would otherwise grow with each run.

{{check:s18-api-projects-quiz:q3}}

## Boss challenge

Follow the whole shopping trip. The test must catch an off-by-one cart count and a wrong total in the history.

{{exercise:s18-api-projects-order}}

## Concept 4: CRM CRUD, and the projects this academy cannot offer

**CRM CRUD.** A CRM (customer relationship manager) keeps records about customers or cases. The ticket API plays this role. Its CRUD project is the full chain from `s18-api-data-workflows`: create, read, patch, put, delete and a 404 at the end, with cleanup. If you want a project test for your portfolio, reuse that chain and add the rules from `s18-api-assertions-validation` (paging, filters, 422 and 409) and the matrix from `s18-api-auth-authz`.

**Banking-style accounts and transfers, and insurance-style policies and claims.** This academy has **no API** for them. That is a real limit. It is marked "coming later". The exercises of this lesson do not cover them. You can still plan them. These ideas come from the lessons you have already finished:

- A transfer is not idempotent. Use an idempotency key so that a retry does not move money twice.
- Boundaries: transfer 0, a negative amount, exactly the whole balance, one cent more than the balance.
- Roles: a customer sees only their own accounts, an agent sees more.
- A claim moves through states, and some moves are not allowed. Test each allowed and each refused move.

When a banking or insurance API exists in the academy, it will get its own exercises. Until then, treat this list as a plan, not as practised skill.

{{check:s18-api-projects-quiz:q4}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "Tell me about an API project you tested." A good answer names the flow: sign up, search, cart, order. It names the checks at each step: status, body, totals and state after. It names the bad inputs and how you kept tests independent. Say honestly which parts you did not cover.

## What you just unlocked

You can test a small API project from the first request to the last, and you can plan projects that need an API you do not have yet. This finishes the API Testing Academy.
