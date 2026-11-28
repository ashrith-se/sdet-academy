> **Mission:** By the end you can build a data factory, an API client and a service class. You can explain how page objects, components and fixtures fit together. You can use sign-in through the API in a fixture.

**Time:** about 28 minutes. **Needs:** `p09-framework-structure-config`, `s12-components-composition` and `s11-fixtures-practical`.

Remember the honest limit from lesson 1. The academy runs one learner file at a time. Each exercise here is one file of the framework. The page object exercise holds a small model of three parts in one file. It is not a full framework.

## Hook

Two tests need a user. One test types `user@example.test`. The other types the same. The shop later refuses two orders from the same email. Both tests fail, but only when they run at the same time.

A data factory fixes this kind of problem. A client class with clear errors fixes the next kind.

## Requirements and acceptance criteria for this lesson

| Req | Acceptance criterion | Checked by |
|---|---|---|
| F5 | Every user from `makeUser` has a different email in the form `user<number>@example.test`. Overrides win. | Milestone 2 |
| F5 | The factory address is accepted by the real shop. A changed address is refused. | Milestone 2 |
| F7 | A fixture signs in through the API and gives a ready page object to each test. | Milestone 3 |
| F7 | A component (`ProductCard`) works inside a page object (`ProductsPage`). | Milestone 3 |
| F6 | The API client throws an `ApiError` with the status for every failed call. | Failure scenario |
| F6 | `ShopApi` has `checkout`, `orders` and `order`. The hidden tests find four planted bugs with it. | Final task |

## Concept 1: a data factory

A **data factory** is a function that builds test data. It gives good defaults. A test passes only the values it cares about.

```ts
makeUser();                              // { id: 'U1', email: 'user1@example.test', ... }
makeUser();                              // { id: 'U2', email: 'user2@example.test', ... }
makeUser({ country: 'DE' });             // a user from Germany, everything else default
```

Three rules make a factory safe.

1. **Unique values.** Anything that must be unique, such as an email, comes from a counter.
2. **Synthetic values.** Use the domain `example.test`. It can never belong to a real person.
3. **Overrides win.** Spread the overrides last, so a test can change any field.

> **Analogy:** a factory is a form with answers already filled in. You only cross out the answers you want to change.

The factory file also holds `makeAddress`. The hidden test sends it to the real shop. A good address is accepted. An address with an empty name is refused with status 422.

In plain English: build data with a function, so tests are short and never share a value that must be unique.

{{exercise:p09-framework-fixtures-pom-api-data-factory}}

## Concept 2: page objects, components and fixtures

You met page objects in Stage 12. Here are the three parts together.

| Part | Job | Example from the exercise |
|---|---|---|
| Component | One reusable piece of a page, such as a card | `ProductCard` has `name()`, `price()`, `addToCart()` |
| Page object | One page. It holds components and actions. | `ProductsPage` has `open()`, `card(id)`, `filterPrice()` |
| Fixture | Builds the parts and hands them to a test | `productsPage` signs in, opens the page, then calls `use` |

```diagram
   test('...', async ({ productsPage }) => {
        productsPage.card(1).addToCart()
   })
        |
        v
   fixture productsPage ---> signs in (API) ---> new ProductsPage(page) ---> open()
        |
        v
   ProductsPage --- card(id) ---> ProductCard (a component with its own root)
```

**Auth in a fixture.** The fixture signs in with `page.request.post('/api/login', ...)`. This is the fast way. The cookie is shared with the page, so the test starts already signed in. Stage 9 showed a faster way for many tests: save the sign-in state once and load it. Both are valid.

**Rule: the page object finds, the test decides.** `poster.price()` returns a locator. The test says `toHaveText('$12.50')`. Checks stay in the test, so a reader sees what is expected.

In plain English: components are pieces, pages hold pieces, fixtures hand the page to the test.

{{exercise:p09-framework-fixtures-pom-api-pom-fixtures}}

## Concept 3: an API client that never hides a failure

An **API client** is a small class that sends requests and reads the answers. It is the base of the service classes.

A client has one hard rule. It must never turn a failure into a quiet success. A wrong password gives status 401 and the body `{ "error": "Invalid email or password" }`. A client that reads only the JSON sees an object and moves on. The test then fails far away, with a strange message.

The fix is small. After reading the answer, check the status. If it is not ok, throw an error that carries the status and the path.

```text
ApiError: POST /api/login failed with status 401: Invalid email or password
```

That one line tells a reader what failed, where and why. It also lets a test check `e.status === 401` on purpose.

> **Common mistake:** catching an error and doing nothing. The test goes on with `undefined` and fails later with a message about something else.

In plain English: fail early, fail loudly, and say what happened.

This is a **failure scenario**. The client hides every failure. Repair it.

{{exercise:p09-framework-fixtures-pom-api-debug-api-client}}

{{check:p09-framework-fixtures-pom-api-quiz:q1}}

## Concept 4: service classes, custom assertions and naming

A **service class** wraps the API of one area, such as orders. Its methods have clear names: `checkout(address)`, `orders()`, `order(id)`. Tests never write a URL. If the URL changes, one file changes.

In this project each method returns `{ status, body }`. A test can then check a success and a failure in the same way.

**Custom assertions** are small helpers that make a check read like a sentence, for example `expectOrderTotal(order, 30)`. They put a common check, and its error message, in one place. Stage 12 practised them in `s12-framework-standards`. They are not a new exercise here.

**Naming.** Files and tests need names that explain themselves.

| Thing | Good name | Poor name |
|---|---|---|
| Test file | `checkout.spec.ts` | `test1.spec.ts` |
| Test title | `empty address is refused with status 422` | `test address` |
| Page object | `CheckoutPage` | `Page2` |
| Method | `placeOrder()` | `click3()` |

## Final task: the ShopApi service class

You write three methods. Then the hidden tests use your class on the real practice shop. They also use it with four planted bugs. A good service class lets a test find each of them.

| Planted bug | What the hidden test checks |
|---|---|
| `shop-address-no-validation` | An empty full name gives status 422 |
| `shop-checkout-double-submit` | The same `checkoutId` twice gives one order |
| `shop-confirmation-wrong-total` | The order read again has total 30 |
| `shop-history-missing-order` | The history lists both orders |

{{exercise:p09-framework-fixtures-pom-api-boss}}

{{check:p09-framework-fixtures-pom-api-quiz:q2}}

> **Interview connection:** "How do you structure API and UI helpers in a framework?" A strong answer: a service class per API area with clear method names. A client that throws typed errors. Factories for data. Page objects for pages and components for repeated pieces. Fixtures to build and hand them over. Tests only describe behaviour and checks.

## What you just unlocked

You have a factory, a client, a service class, and a model of page object, component and fixture. Next: reports, traces, parallel runs, CI and documentation, and the framework review checklist.
