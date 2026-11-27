# Lab contract: Shop extension (Project 3 gaps)

Owner: practice-app agent. Code: `src/practice-app/labs/shop-ext.ts`. Tests: `tests/practice-app/lab-shop-ext.test.ts`.
All data is synthetic and in memory. `POST /__reset` clears the extra orders. Servers bind `127.0.0.1` only.
Mutants are switched on per request with header `x-mutant: <id>` (or cookie `mutant=<id>`).

## Audit: what the first shop already had

| Scope item | Status | Where |
|---|---|---|
| Registration | exists (form check only, no account is stored) | `/signup.html`, `POST /api/signup` |
| Login | exists | `/login.html`, `POST /api/login` (user@example.test / Password123!) |
| Search | exists | `/shop.html`, `GET /api/products?q=` (mutant `shop-search-ignored`) |
| Category filter | exists | `/shop.html`, `?category=` |
| Product page | missing (only the JSON `GET /api/products/:id`) | added: `/shop/product.html` |
| Price filter and price sort | missing | added: `/shop/products.html`, `GET /api/shop/products` |
| Cart | exists | `/shop.html`, `/api/cart` (mutant `cart-count-wrong`) |
| Checkout | partly: one "Place order" button, no checkout page | added: `/shop/checkout.html` |
| Address | missing | added: address form and validation |
| Order confirmation | missing | added: `/shop/confirmation.html` |
| Order history | exists for the old button | `/orders.html` (mutant `orders-wrong-total`) |

Nothing existing was changed. The new pages read the same cart through `/api/cart` and use the same login (cookie or Bearer token from `POST /api/login`).
Limit: orders placed on `/shop/checkout.html` appear in `/shop/orders.html`, not in `/orders.html` (the old order API is unchanged).

## Pages

All pages have a header with `getByTestId('who')` ("Signed in as user@example.test" or "Signed out"), a button `Sign in as demo user`, and links to the other pages. Sign in with the demo button, `/login.html`, or `request.post('/api/login')` on the same browser context.

### `/shop/products.html` (find products)

| Element | How to find it |
|---|---|
| Search | `getByLabel('Search products')` |
| Category | `getByLabel('Category')` (All categories, books, gadgets, toys, garden) |
| Price range | `getByLabel('Minimum price')`, `getByLabel('Maximum price')` |
| Sort | `getByLabel('Sort')`: values `name:asc` (Name A to Z), `price:asc`, `price:desc` |
| Buttons | `getByRole('button', { name: 'Apply filters' })`, `getByRole('button', { name: 'Clear filters' })` |
| Error | `getByTestId('filter-error')`, e.g. "maxPrice must be a number such as 10 or 12.50" |
| Count | `getByTestId('result-count')`: "24 products found" |
| Results | `getByTestId('product-list')`; cards `getByTestId('product-card-<id>')` with `card-price-<id>`, `card-category-<id>`; 8 per page |
| Add | `getByRole('button', { name: 'Add <name> to cart' })`; message `getByTestId('list-message')`: "<name> was added to your cart." |
| Paging | `Previous`, `Next` buttons; `getByTestId('page-info')`: "Page 1 of 3" |

### `/shop/product.html?id=<n>`

`getByTestId('product-name')`, `product-category`, `product-price` ("$12.50"), `product-stock` ("In stock (n left)"), `getByLabel('Quantity')`, `getByRole('button', { name: 'Add to cart' })`, `getByTestId('cart-message')` ("Added 2 x Test Pyramid Poster to your cart."), `getByTestId('cart-count')`. Unknown id: `getByTestId('product-error')` = "This product does not exist."

### `/shop/checkout.html`

Summary: `getByTestId('checkout-items')` (items `checkout-item-<productId>`), `subtotal`, `shipping`, `checkout-total` (all like "$30.00"). Shipping is $5.00 when the subtotal is under $50.00, else $0.00. Empty cart: `getByTestId('empty-cart')` and Place order is disabled.
Address form: `getByLabel('Full name')`, `getByLabel('Street address')`, `getByLabel('City')`, `getByLabel('Postcode')`, `getByLabel('Country')` (US, GB, DE, IN, AU), `getByRole('button', { name: 'Place order' })`.
Errors: `getByTestId('error-fullName' | 'error-street' | 'error-city' | 'error-postcode' | 'error-country')`:
"Full name must be 2 to 60 characters long", "Street address must be 3 to 80 characters long", "City must be 2 to 60 characters long", "Postcode must be 4 to 10 letters, digits, spaces or dashes", "Choose a country". General message `getByTestId('checkout-message')`.
The page makes one `checkoutId` when it loads. A second send with the same id returns the same order, so a double click makes one order. Success goes to the confirmation page.

### `/shop/confirmation.html?order=<id>`

`getByRole('heading', { name: 'Order confirmation' })`, `getByTestId('order-id')` ("SHOP-5001"), `order-status` ("Confirmed"), `order-items`, `order-subtotal`, `order-shipping`, `order-total`, `order-address`. Unknown order: `getByTestId('confirmation-error')`.

### `/shop/orders.html`

`getByTestId('order-count')` ("1 orders"), `getByTestId('shop-orders-list')`, rows `getByTestId('order-row-<id>')` (newest first). The order id links to the confirmation page.

## REST API

Errors: `{ "error", "code", "fields"? }`. Login with `POST /api/login` (Bearer token or `session` cookie).

| Method, path | Auth | Success | Failure |
|---|---|---|---|
| GET `/api/shop/products` | none | 200 `{ items, total, page, pageSize }`. Params: `q`, `category`, `minPrice`, `maxPrice` (both ends included), `sort` (id, name, price), `order` (asc, desc), `page`, `pageSize` (1 to 50, default 8). Ties by id | 400 `INVALID_QUERY` with `fields` (bad number, min above max, bad sort) |
| GET `/api/shop/products/:id` | none | 200 `{ id, name, category, price, stock }` | 404 `PRODUCT_NOT_FOUND` |
| GET `/api/shop/checkout/preview` | yes | 200 `{ items, subtotal, shipping, total }` from the current cart | 401 |
| POST `/api/shop/checkout` | yes | 201 order `{ id, email, items, subtotal, shipping, total, address, status: "Confirmed", date }`; the cart is emptied. Same `checkoutId` again: 200 with the same order | 401; 400 `CART_EMPTY`; 422 `VALIDATION_ERROR` with `fields` (fullName, street, city, postcode, country) |
| GET `/api/shop/orders` | yes | 200 `{ orders }` for the caller, newest first | 401 |
| GET `/api/shop/orders/:id` | yes | 200 order | 401; 404 `ORDER_NOT_FOUND` (also for another user's order) |

Body of POST checkout: `{ "checkoutId": "<up to 64 characters, optional>", "address": { fullName, street, city, postcode, country } }`. Order ids are `SHOP-5001`, `SHOP-5002`, ... (reset restarts at 5001).
Seed facts: 24 products; books 5; price from 10 to 20 inclusive gives 10 products; "Test Pyramid Poster" (id 1) costs 12.50; "Mock Server Kit" (id 6) costs 54.00 (free shipping).

## Mutants

| Id | Symptom | Assertion that catches it |
|---|---|---|
| shop-filter-price-ignored | `minPrice`/`maxPrice` have no effect | `minPrice=10&maxPrice=20` total is 10 (not 24) |
| shop-sort-price-reversed | `sort=price&order=asc` gives high to low | first item price is less than or equal to the second |
| shop-product-page-wrong-price | price is rounded down ($12 not $12.50) | `product-price` is "$12.50" |
| shop-address-no-validation | empty address accepted (201) | POST with empty fields gives 422; UI shows `error-fullName` |
| shop-confirmation-wrong-total | confirmation total is $1 too high | `order-total` equals `checkout-total` |
| shop-checkout-double-submit | same `checkoutId` makes two orders and the cart stays full | after a double click `order-count` is "1 orders" |
| shop-history-missing-order | newest order missing from history | history has every placed order |

## Playwright snippets

```ts
const base = 'http://127.0.0.1:4320';
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };
test.beforeEach(async ({ request }) => { await request.post(`${base}/__reset`); });

async function loginAndFillCart(request) {
  const { token } = await (await request.post(`${base}/api/login`, { data: { email: 'user@example.test', password: 'Password123!' } })).json();
  const headers = { authorization: `Bearer ${token}` };
  await request.post(`${base}/api/cart`, { headers, data: { productId: 1, qty: 2 } });
  return headers;
}

test('price filter', async ({ request }) => {                      // shop-filter-price-ignored
  const body = await (await request.get(`${base}/api/shop/products?minPrice=10&maxPrice=20&pageSize=50`)).json();
  expect(body.total).toBe(10);
  expect(body.items.every((p) => p.price >= 10 && p.price <= 20)).toBe(true);
});
test('price sort', async ({ request }) => {                        // shop-sort-price-reversed
  const { items } = await (await request.get(`${base}/api/shop/products?sort=price&order=asc`)).json();
  expect(items[0].price).toBeLessThanOrEqual(items[1].price);
});
test('product page price', async ({ page }) => {                   // shop-product-page-wrong-price
  await page.goto(`${base}/shop/product.html?id=1`);
  await expect(page.getByTestId('product-price')).toHaveText('$12.50');
});
test('address is validated', async ({ request }) => {              // shop-address-no-validation
  const headers = await loginAndFillCart(request);
  const r = await request.post(`${base}/api/shop/checkout`, { headers, data: { address: {} } });
  expect(r.status()).toBe(422);
});
test('confirmation total equals order total', async ({ request }) => {  // shop-confirmation-wrong-total
  const headers = await loginAndFillCart(request);
  const order = await (await request.post(`${base}/api/shop/checkout`, { headers, data: { address } })).json();
  const shown = await (await request.get(`${base}/api/shop/orders/${order.id}`, { headers })).json();
  expect(shown.total).toBe(30);
});
test('double submit makes one order', async ({ request }) => {      // shop-checkout-double-submit
  const headers = await loginAndFillCart(request);
  const data = { checkoutId: 'once', address };
  await request.post(`${base}/api/shop/checkout`, { headers, data });
  await request.post(`${base}/api/shop/checkout`, { headers, data });
  expect((await (await request.get(`${base}/api/shop/orders`, { headers })).json()).orders).toHaveLength(1);
});
test('history lists the order', async ({ request }) => {            // shop-history-missing-order
  const headers = await loginAndFillCart(request);
  await request.post(`${base}/api/shop/checkout`, { headers, data: { address } });
  expect((await (await request.get(`${base}/api/shop/orders`, { headers })).json()).orders).toHaveLength(1);
});
```

## Limits

- The extra order history is separate from `/orders.html` and `GET /api/orders`.
- No payment, no stock reduction, no tax, no discount codes, no address book, no order cancel.
- State is in memory. Reset before tests that count orders.
