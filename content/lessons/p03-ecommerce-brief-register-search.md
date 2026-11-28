> **Mission:** By the end you can turn a shop brief into acceptance criteria. You can test registration, login, search and filters with Playwright. You can show that each test fails when the shop is broken.

**Time:** about 28 minutes. **Needs:** `s05-mini-project-shop-inspector`, `s07-assertions-core` and `s12-pom-basics`.

This is Project 3. It has three lessons. Each lesson is about 30 minutes. You build the tests for a small online shop.

## How a project works here

A project is bigger than a lesson. It has parts that a real job also has. This table shows each part and where you find it.

| Project part | Where you find it |
|---|---|
| Requirements | The table in this lesson |
| Synthetic data | The demo customer and a made-up address. Nothing is real. |
| Local app | The practice shop on your own computer |
| Starter tests | Every exercise starts about 90 percent finished |
| Acceptance criteria | A table in each lesson |
| Guided milestones | The exercises called "Milestone" |
| Independent challenge | The "Mini boss" and the "Final assessment" |
| Automated validation | A real run, plus planted bugs |
| Failure scenarios | The exercises called "Failure scenario" |
| Review checklist | The end of lesson 3 |

**Planted bugs.** The practice shop can break on purpose, one defect at a time. We call each defect a **mutant**. Your test must pass on the healthy shop. It must also fail on each mutant. If it does not fail, the test cannot protect anyone.

**Honest limits.** The shop has no payment. The sign-up form checks the fields but does not keep the account. All data lives in memory and resets when the app restarts. The new order history is separate from the old `/orders.html` page.

## The brief

You join a small team. The team sells posters, mugs and books for testers. The owner wants to release a new checkout next week. She asks you one question: "Can I trust it?"

Your job is to write Playwright tests that give a real answer. You build them step by step over three lessons.

## Requirements

Here is the full list for the project. This lesson covers R1 to R4.

| Id | Requirement | Lesson |
|---|---|---|
| R1 | A visitor can register. Missing fields are refused. | 1 |
| R2 | The demo customer can log in. A wrong password is refused. | 1 |
| R3 | A visitor can search for products by name. | 1 |
| R4 | A visitor can filter by price and sort by price. A bad price shows an error. | 1 |
| R5 | A product page shows the right name and price. | 2 |
| R6 | A signed-in customer can add products to the cart. | 2 |
| R7 | Checkout shows the right total. A bad address is refused. | 2 |
| R8 | An order confirmation shows the same total as the checkout. | 2 |
| R9 | The order history lists every order, newest first. | 3 |
| R10 | Clicking Place order twice makes only one order. | 3 |

## Concept 1: from a requirement to a test

A requirement says what the shop must do. It is often too vague to test. An **acceptance criterion** is a sentence that says exactly what you will check.

Example. R4 says "filter by price". That is vague. A criterion is: "A price from 10 to 20 shows 10 products, and every price is from 10 to 20."

Now you can write the test. You also know the planted bug to try: a shop that ignores the price filter shows 24 products, so the test fails.

```diagram
 requirement      acceptance criterion          test           mutant
 +-----------+    +---------------------+    +---------+    +----------------+
 | R4 filter | -> | 10..20 shows 10     | -> | expect  | -> | filter ignored |
 | by price  |    | products, all in    |    | count   |    | test must FAIL |
 +-----------+    | range               |    | = 10    |    +----------------+
                  +---------------------+    +---------+
```

> **Analogy:** a requirement is a wish. An acceptance criterion is a ruler. You can measure with a ruler.

In plain English: write down exactly what "done" looks like. Then the test is easy to write.

{{check:p03-ecommerce-brief-register-search-quiz:q1}}

## Concept 2: registration and login

Forms have two paths. The **happy path** is the way things should work. The **unhappy path** is the way a user makes a mistake. A good project tests both.

Look at the sign-up form at `/signup.html`.

| Path | What you do | What you see |
|---|---|---|
| Happy | Fill name, email and tick the terms. | `Account created: SIGN-... (free plan)` |
| Unhappy | Press the button with an empty form. | A list of errors. The first is `Name is required`. |

The login form at `/login.html` works the same way.

| Path | What you do | What you see |
|---|---|---|
| Happy | `user@example.test` and `Password123!` | `Welcome, user@example.test` |
| Unhappy | The right email and a wrong password | `Invalid email or password` |

After a good login the shop also knows you. Open `/shop/orders.html` and the header says `Signed in as user@example.test`. The first exercise checks this too.

> **Common mistake:** testing only the happy path. A shop that accepts every password would still pass.

In plain English: test what should work, and test what should be refused.

{{exercise:p03-ecommerce-brief-register-search-register-login}}

## Concept 3: search and filters, API first

You can test the filters through the browser. You can also test them through the API. An **API** is the address the page itself calls to get its data.

The API check is much faster. It needs no browser. It is a good first layer. The browser check then only needs to prove that the page shows the answer.

```diagram
        slow, few                      fast, many
   +---------------------+      +------------------------+
   | browser test        |      | API test               |
   | page shows result   |      | filter logic is right  |
   +---------------------+      +------------------------+
```

The product API is `GET /api/shop/products`. It accepts these query parts.

| Query part | Meaning | Example |
|---|---|---|
| `q` | name contains the text | `q=mug` |
| `category` | one category | `category=books` |
| `minPrice`, `maxPrice` | price range, both ends included | `minPrice=10&maxPrice=20` |
| `sort`, `order` | sort by `price` or `name`, `asc` or `desc` | `sort=price&order=asc` |
| `pageSize` | 1 to 50, the default is 8 | `pageSize=50` |

A bad value, such as `maxPrice=abc`, gives status 400 and the code `INVALID_QUERY`.

Facts you can use as your oracle: the shop has 24 products. Ten of them cost from 10 to 20 dollars, including both ends.

> **Analogy:** a restaurant has a kitchen and a dining room. You can check the kitchen without sitting at a table.

In plain English: test the logic where it is cheapest, then test the page once.

{{exercise:p03-ecommerce-brief-register-search-filters-api}}

## Concept 4: the Find products page and waiting

The page `/shop/products.html` has a filter form. Here is how to find each part.

| Part | How to find it |
|---|---|
| Search box | `getByLabel('Search products')` |
| Category | `getByLabel('Category')` |
| Price range | `getByLabel('Minimum price')` and `getByLabel('Maximum price')` |
| Sort | `getByLabel('Sort')`, with values such as `price:asc` |
| Apply | `getByRole('button', { name: 'Apply filters' })` |
| Count text | `getByTestId('result-count')`, for example `10 products found` |
| Error text | `getByTestId('filter-error')` |

When you press Apply, the page asks the API and then updates. This takes a short moment. A test that reads the page too early sees the old text.

There are two ways to check text.

```ts
// Reads once. It can read the old text.
const text = await page.getByTestId('result-count').textContent();
expect(text).toBe('10 products found');

// Waits and tries again until the text matches, or the time is over.
await expect(page.getByTestId('result-count')).toHaveText('10 products found');
```

The second way is called a **web-first assertion**. Use it every time.

> **Common mistake:** a label that is almost right. `getByLabel('Min price')` does not find the label `Minimum price`. The error message names the label it could not find.

In plain English: ask Playwright to wait for the page. Do not read it once and hope.

The next exercise is a **failure scenario**. A test is broken. You find out why and repair it.

{{exercise:p03-ecommerce-brief-register-search-debug-filter-ui}}

## Acceptance criteria for this lesson

| Req | Acceptance criterion | Checked by |
|---|---|---|
| R1 | An empty form shows `Name is required`. A good form shows `Account created`. | Milestone 1 |
| R2 | A wrong password shows `Invalid email or password`. A good login shows `Welcome, ...`. | Milestone 1 |
| R4 | Price 10 to 20 gives 10 products. Price sort never goes down. A bad price gives 400. | Milestone 2 |
| R4 | The page shows `10 products found` after Apply. | Failure scenario |
| R3, R4 | Page 1 of a price sort starts with Selector Seeds at 4.75. | Mini boss |

## Mini boss: three checks for the Find products page

Write three tests on your own. The criteria are in the exercise. Use a helper that is already finished. Remember to wait with web-first checks.

{{exercise:p03-ecommerce-brief-register-search-boss}}

{{check:p03-ecommerce-brief-register-search-quiz:q2}}

> **Interview connection:** "How do you decide what to test in a new feature?" A strong answer starts from the requirement. You turn it into acceptance criteria with exact values. You test the happy and the unhappy path. You test logic in the API when you can, and the page once. You prove that a test can fail by using a planted defect.

## What you just unlocked

You can turn a brief into criteria and tests. You can test forms, filters and sorting. You know why a test must be able to fail. Next you add the product page, the cart and the checkout.
