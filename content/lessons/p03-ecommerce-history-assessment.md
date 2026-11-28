> **Mission:** By the end you can test the order history. You can rebuild the Shop Inspector checks with Playwright. You can organise tests with an API helper, a page object and fixtures. You finish with an independent final assessment.

**Time:** about 30 minutes. **Needs:** `p03-ecommerce-cart-checkout` and `s11-fixtures-practical`.

## Hook

The release is tomorrow. A teammate says: "My old Shop Inspector from Stage 5 said all good. Then a customer lost an order." The history page hid the newest order. The inspector never looked at it.

Today you close that gap, and you tidy your tests so a team can keep them.

## Code you will see

| You see | It means |
|---|---|
| `class ShopApi { ... }` | a plan for one helper object. It holds the API calls. |
| `base.extend<Fixtures>({ ... })` | makes your own `test` with extra ready-made tools |
| `await use(thing)` | gives `thing` to the test. Code after it runs when the test ends. |
| `locator('tr').first()` | the first table row inside a locator |

## Requirements and acceptance criteria for this lesson

| Req | Acceptance criterion |
|---|---|
| R9 | With two orders the history says `2 orders` and the newest order, `SHOP-5002`, is the first row. With none it says `0 orders`. A signed-out visitor sees `Please sign in first.` |
| R9 | The order number is a link. It opens the confirmation page for that order. |
| Inspector | Login: the right password gives 200 and a wrong password gives 401. Search: every result matches the word, and a word with no match gives an empty list. Cart: 2 posters and 1 mug give count 3 and total 34.99. |
| Framework | One API helper, one page object and fixtures prepare the checkout. Tests contain no URLs for setup. |
| All | The full journey from sign in to history works. An empty address is refused. |

## Concept 1: the order history

The page `/shop/orders.html` lists the orders of the signed-in customer. The newest order comes first.

| Part | How to find it |
|---|---|
| Count | `getByTestId('order-count')`, for example `2 orders` |
| Rows | `getByTestId('shop-orders-list')`, each row has `order-row-<id>` |
| Order link | `getByRole('link', { name: 'SHOP-5001' })` |
| Message | `getByTestId('orders-message')` |

To test the history you need orders. Do not click through the checkout form each time. Place orders with API calls in setup. Then use the browser to check what the customer sees.

Order numbers start at `SHOP-5001` after a reset. So your tests can use exact numbers.

> **Common mistake:** counting only the first order. A bug that hides the newest order needs a test with two orders, so that you can see which one is missing.

Remember the limit. The new history is separate from the old `/orders.html` page.

In plain English: create the data fast with the API, then check the page.

{{exercise:p03-ecommerce-history-assessment-history}}

## Concept 2: rebuild the Shop Inspector with Playwright

In Stage 5 you built a robot with `fetch`. It checked login, search and the cart. Now you rebuild the same three checks as Playwright tests. The thinking is the same. Playwright gives you a runner, clear reports and traces.

| Inspector check | What a bug looks like | Strong check |
|---|---|---|
| Login | Any password is accepted (`login-accepts-any-password`) | Also send a wrong password. Expect 401. |
| Search | The word is ignored (`shop-search-ignored`) | Every result contains the word. No match gives an empty list. |
| Cart | The count is one too high (`cart-count-wrong`) | Work out count 3 and total 34.99 yourself. |

A weak version of each check passes on the broken shop. The next exercise is a **failure scenario**. All three tests are green, but the shop is broken. Make them strong.

> **Analogy:** a smoke alarm that never goes off is worse than none. People stop looking for fire.

In plain English: a green test only matters if it can turn red.

{{exercise:p03-ecommerce-history-assessment-debug-inspector}}

{{check:p03-ecommerce-history-assessment-quiz:q1}}

## Concept 3: an API helper, a page object and fixtures

Look at your checkout tests from lesson 2. Each one repeats the same setup. Each one repeats the same locators. If a label changes, many tests break.

A small framework removes the repeats.

| Part | Job | Example |
|---|---|---|
| API helper | Knows the API. Sets up data. | `shopApi.addToCart(1, 2)` |
| Page object | Knows where things are on one page. | `checkoutPage.fillAddress(a)` |
| Fixture | Builds the parts and gives them to a test. | `async ({ checkoutPage }) => ...` |

```diagram
   test  --asks for-->  checkoutPage  --needs-->  shopApi
                           |                         |
                      page object              API helper
                      (locators)               (reset, sign in, cart)
```

The page object only says where things are. The test decides what to check. Checks stay in the test.

**Honest limit.** A real framework keeps each part in its own file. The academy runs one learner file at a time. So the API helper, the page object and the fixtures sit together in one file. This is a small model of the structure. It is not a full framework. Project 9 goes further.

In plain English: put each job in one place. Tests then read like a story.

{{exercise:p03-ecommerce-history-assessment-fixtures-pom}}

## Final assessment: the whole journey

There is no step-by-step help now. You write two tests from the acceptance criteria.

1. **The journey.** Sign in, filter, open the product, add it, check out, read the confirmation, open the history.
2. **The unhappy path.** Place an order with an empty address.

Five planted bugs are used. Your tests must fail for every one. Use the failure scenarios table from lesson 2 as your map.

| Planted bug | Which step of your journey catches it |
|---|---|
| `shop-filter-price-ignored` | The product count after the filter |
| `shop-product-page-wrong-price` | The price on the product page |
| `shop-address-no-validation` | The unhappy path test |
| `shop-confirmation-wrong-total` | The total on the confirmation page |
| `shop-history-missing-order` | The count and the row in the history |

{{exercise:p03-ecommerce-history-assessment-final}}

{{check:p03-ecommerce-history-assessment-quiz:q2}}

## Review checklist for Project 3

Use this list before you call the project done.

| Check | Question to ask |
|---|---|
| Requirements | Does every requirement R1 to R10 have at least one test? |
| Criteria | Does each test check an exact value, not just "something appeared"? |
| Unhappy paths | Did you test a wrong password, an empty form, a bad price and an empty address? |
| Oracle | Do totals come from your own sums, not from the page? |
| Waiting | Do all checks wait (`toHaveText`, `toHaveURL`) and never use a fixed pause? |
| Independence | Does each test reset the shop and run alone? |
| Planted bugs | Did you see each test fail for its planted bug? |
| Structure | Are setup and locators in one place, not copied? |
| Data | Is all data synthetic? |
| Honesty | Does your report say what you did not test (payment, stock, tax)? |

> **Interview connection:** "Tell me about an automation project you built." A strong answer names the application and the requirements. It names the layers: API tests for logic, browser tests for the journey. It says how you proved that tests can fail, with planted bugs. It says how fixtures and page objects keep the tests easy to change. It also says what you did not cover.

## What you just unlocked

You finished Project 3. You can plan, build and prove an end-to-end test suite for an online shop. You used fixtures, an API helper and a page object. Project 9 takes the same ideas and builds the pieces of a team framework.
