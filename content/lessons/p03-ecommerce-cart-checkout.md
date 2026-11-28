> **Mission:** By the end you can test the product page, the cart, checkout and the order confirmation. You can work out the expected total yourself. You can find a weak test that passes for the wrong reason.

**Time:** about 28 minutes. **Needs:** `p03-ecommerce-brief-register-search`.

## Hook

The owner reads your report from lesson 1. She is happy. Then she asks a sharper question. "A customer pays 30 dollars. The confirmation says 31 dollars. Would your tests notice?"

This lesson makes sure they would.

## Code you will see

| You see | It means |
|---|---|
| `test.beforeEach(...)` | runs before every test, so each test starts clean |
| `page.request.post(...)` | sends an API call that shares the browser cookies |
| `getByTestId('x')` | finds the element that has the test id `x` |
| `toHaveURL(/regex/)` | waits until the address matches the pattern |

## Requirements and acceptance criteria for this lesson

| Req | Acceptance criterion |
|---|---|
| R5 | The product page for id 1 shows `Test Pyramid Poster` and the price `$12.50`. An unknown id shows `This product does not exist.` |
| R6 | A signed-in customer adds 2 posters. The page says `Added 2 x Test Pyramid Poster to your cart.` and the cart count is 2. A signed-out visitor sees `Please sign in first.` |
| R7 | With 2 posters the subtotal is $25.00, shipping $5.00 and the total $30.00. An empty address shows errors and makes no order. |
| R8 | The confirmation page shows an order number that starts with `SHOP-`, the status `Confirmed` and the same total as the checkout. |
| R10 | Sending the same checkout twice makes one order. |

## Concept 1: the product page and the cart

The product page is `/shop/product.html?id=1`. It shows the name, category, price and stock. It has a quantity box and an Add to cart button.

| Part | How to find it |
|---|---|
| Name | `getByTestId('product-name')` |
| Price | `getByTestId('product-price')`, for example `$12.50` |
| Quantity | `getByLabel('Quantity')` |
| Add | `getByRole('button', { name: 'Add to cart' })` |
| Message | `getByTestId('cart-message')` |
| Cart count | `getByTestId('cart-count')` |

The cart belongs to a signed-in customer. Typing the login form in every test is slow. So the tests sign in with one API call. The browser then has the cookie too.

```ts
await page.request.post('/api/login', {
  data: { email: 'user@example.test', password: 'Password123!' },
});
```

Each test also resets the shop first. Then a test never depends on another test.

> **Analogy:** a good test is like a clean kitchen. You start every dish with clean tools.

In plain English: sign in fast through the API, reset the data, then test what the customer sees.

{{exercise:p03-ecommerce-cart-checkout-product-cart}}

## Concept 2: checkout, shipping and the oracle

The checkout page is `/shop/checkout.html`. It shows the cart items, the subtotal, the shipping and the total. Shipping costs $5.00 when the subtotal is under $50.00. From $50.00 it is free.

A test must not copy the total from the page. That would agree with any wrong number. The test works out the expected total itself. Your own calculation is the **oracle**.

```diagram
  2 posters x 12.50 = 25.00  (subtotal)
  25.00 is under 50.00       -> shipping 5.00
  25.00 + 5.00               = 30.00  (expected total)
  page says 30.00 ?          -> pass.   Page says 31.00 ? -> fail
```

The address form has five fields. Each one has its own error message.

| Field | How to find it | Error when wrong |
|---|---|---|
| Full name | `getByLabel('Full name')` | `Full name must be 2 to 60 characters long` |
| Street address | `getByLabel('Street address')` | `Street address must be 3 to 80 characters long` |
| City | `getByLabel('City')` | `City must be 2 to 60 characters long` |
| Postcode | `getByLabel('Postcode')` | `Postcode must be 4 to 10 letters, digits, spaces or dashes` |
| Country | `getByLabel('Country')` | `Choose a country` |

The error text is in `getByTestId('error-fullName')`, `error-street`, `error-city`, `error-postcode` and `error-country`.

> **Common mistake:** testing only a good address. A shop that accepts an empty address would still pass.

In plain English: work out the right total yourself, and also try the bad address.

{{exercise:p03-ecommerce-cart-checkout-address-total}}

{{check:p03-ecommerce-cart-checkout-quiz:q1}}

## Concept 3: the confirmation page, and tests that prove nothing

After a good address the shop shows `/shop/confirmation.html?order=SHOP-5001`. It has the order number, the status and the total.

Two things go wrong in tests here.

1. **Reading too early.** `expect(page.url())` reads the address once. The page may not have moved yet. Use `await expect(page).toHaveURL(...)`, which waits.
2. **A check that is too weak.** `expect(total).toBeTruthy()` passes for any text. It passes for a wrong total too. Compare with the number you worked out.

A test that stays green when the shop is wrong is worse than no test. People trust it.

In plain English: every check must be able to fail for the right reason.

This is your second **failure scenario**. A test is broken and also weak. Repair both.

{{exercise:p03-ecommerce-cart-checkout-debug-confirmation}}

## Concept 4: the order API and double submit

Some bugs are easier to see in the API. A customer who clicks Place order twice must get only one order. The page sends one `checkoutId` when it loads. If the same id arrives twice, the shop returns the first order and answers 200.

| Call | Success | Failure |
|---|---|---|
| `POST /api/shop/checkout` | 201 and the order | 422 `VALIDATION_ERROR` with `fields`; 400 `CART_EMPTY` |
| Same `checkoutId` again | 200 and the same order | |
| `GET /api/shop/orders/:id` | 200 and the order | 404 `ORDER_NOT_FOUND` |

Read the order again from the server. A wrong total may only show up when you read it again.

> **Interview connection:** "How would you test a payment button that a user clicks twice?" A strong answer: send the same request twice with the same id, then count the orders. Check that the second answer is the same order and that the cart is empty.

## Failure scenarios: which test catches which bug

This table is your map for the whole project.

| Planted bug | What a customer sees | The test that must fail |
|---|---|---|
| `shop-product-page-wrong-price` | Price shows `$12` | Product page price check |
| `cart-count-wrong` | Cart count one too high | Cart count check |
| `shop-address-no-validation` | An empty address is accepted | Empty address check |
| `shop-confirmation-wrong-total` | The confirmation shows one dollar too much | Confirmation total check |
| `shop-checkout-double-submit` | Two orders for one click | Double submit check |

## Mini boss: three checks for the order API

Write three API tests on your own. The criteria are in the exercise. No browser opens, so they run fast.

{{exercise:p03-ecommerce-cart-checkout-boss}}

{{check:p03-ecommerce-cart-checkout-quiz:q2}}

## What you just unlocked

You can test a full purchase up to the confirmation. You can work out an oracle, test the unhappy path and find weak checks. Next you add the order history, fixtures and page objects, and the final assessment.
