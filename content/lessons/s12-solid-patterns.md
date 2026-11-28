> **Mission:** By the end you can name the five SOLID ideas in test code. You can use a factory and a builder. You can refactor a page class so it has one job.

**Time:** about 18 minutes. **Needs:** `s12-components-composition`.

## Code you will see

| You see | It means |
|---|---|
| `class A extends B` | A is a child of B |
| `super.login(...)` | call the same method of the parent |
| `{ ...base, isAdmin: true }` | copy `base`, then add one field |
| `return this` | give back the same object, so you can chain calls |
| `strategies[kind]` | look up a function by its name |

## Hook

Mia's page class has 60 methods. It clicks buttons, formats prices and builds test users. One small change breaks five tests. She asks: "How do I keep a class small?"

The earlier lesson named the SOLID ideas in a table. This lesson shows each one in test code, with output you can check.

## Concept 1: one job, and open for extension

**Single responsibility** means a class has one reason to change. Look at this class:

```js
class ShopPage {
  search(term) { /* clicks and types */ }
  formatPrice(cents) { /* price text */ }
  makeUser() { /* test data */ }
}
```

It has three jobs: talk to the page, format prices and make data. If the price format changes, you edit the page class. Give each job its own class. `ShopPage` then only knows the page.

**Open for extension, closed for edits** means you add new behaviour without editing old code. Here is a locator strategy. A strategy is a small function that turns a value into a selector.

```js
const strategies = { css: (v) => v, text: (v) => `text=${v}` };
const toSelector = (kind, value) => strategies[kind](value);

strategies.testId = (v) => `[data-testid="${v}"]`;   // new, no edit above

console.log(toSelector('text', 'Pay'));
console.log(toSelector('testId', 'pay'));
```

Expected output:

```
text=Pay
[data-testid="pay"]
```

The function `toSelector` never changed. You only added one line to the object.

> **Analogy:** a power strip. You plug in a new lamp. You do not open the wall.

In plain English: one class, one job. Add new behaviour by adding code, not by editing code that works.

{{exercise:s12-solid-patterns-open-closed-quick}}

{{check:s12-solid-patterns-quiz:q1}}

## Concept 2: a child must keep the promise, and keep interfaces small

**Liskov** (say "LISS-koff") means a child class works everywhere its parent works. The parent makes a promise: `login` returns an object with `ok` and `user`, and it never throws. A child may add fields. It may not break the promise.

```js
class LoginPage {
  login(user, password) { return { ok: password.length >= 8, user }; }
}
class AdminLoginPage extends LoginPage {
  login(user, password) { return { ...super.login(user, password), isAdmin: true }; }
}
console.log(new AdminLoginPage().login('ana', 'longenough'));
```

Expected output:

```
{ ok: true, user: 'ana', isAdmin: true }
```

The child asked its parent, then added `isAdmin`. Any code that reads `ok` and `user` still works. A child that throws, or returns text instead, breaks that code.

**Interface segregation** means a class should not carry methods it never uses. An **interface** is a list of the methods a user of the class may call. In TypeScript:

```ts
interface Clickable { click(): Promise<void> }
interface Fillable { fill(text: string): Promise<void> }
```

A button is only `Clickable`. A text box is `Clickable` and `Fillable`. A button never needs a `fill` method that throws "not supported". Small interfaces are easier to fake in a test.

> **Common mistake:** a child that throws "not supported" in a method it inherited. This breaks the Liskov idea.

In plain English: a child keeps the parent's promise. Many small interfaces are better than one big one.

{{check:s12-solid-patterns-quiz:q2}}

## Debug mission

`AdminLoginPage` works for admins, but the shared helper breaks when it gets the admin page. Find the two broken promises.

{{exercise:s12-solid-patterns-liskov-debug}}

The cause: the child threw an error for an empty password, and it used a stricter rule than the parent. The parent accepts 8 letters. The child asked for 12. Code written for the parent could not trust the child. The fix is to ask `super.login` and only add to the result.

## Concept 3: dependency inversion and the one-job page

**Dependency inversion** means a class gets the things it needs from outside. It does not build them itself. Look at this page class:

```js
class ShopPage {
  constructor(page, prices = new PriceTools()) {
    this.page = page;
    this.prices = prices;
  }
  totalText(items) { return this.prices.format(this.prices.total(items)); }
}
```

`ShopPage` receives `page` and `prices`. A test can pass a fake `prices` that always answers `'$1.00'`. Then the test checks the page class alone. This is also called **dependency injection**: the needed object is injected from outside.

Playwright fixtures do the same job. The test runner builds the page object and hands it to the test.

> **Analogy:** a chef who is given the ingredients. The chef does not grow the vegetables.

In plain English: do not build your helpers inside the class. Receive them.

{{check:s12-solid-patterns-quiz:q3}}

## Mini boss

`ShopPage` has two methods that still do price math by themselves. Give it one job.

{{exercise:s12-solid-patterns-srp-boss}}

## Concept 4: two patterns: factory and builder

A **pattern** is a known solution to a problem that comes back often.

A **factory** is a function that makes ready objects. Callers change only what they need.

```js
function makeUser(overrides = {}) {
  return { name: 'Test User', email: 'user1@example.test', plan: 'free', ...overrides };
}
console.log(makeUser({ plan: 'pro' }));
```

Expected output:

```
{ name: 'Test User', email: 'user1@example.test', plan: 'pro' }
```

A **builder** makes an object in steps. Each step returns `this`. The last step, `build()`, gives the result.

```js
class OrderBuilder {
  constructor() { this.items = []; this.coupon = null; }
  withItem(name, qty) { this.items.push({ name, qty }); return this; }
  withCoupon(code) { this.coupon = code; return this; }
  build() { return { items: [...this.items], coupon: this.coupon }; }
}
const order = new OrderBuilder().withItem('pen', 2).withCoupon('SAVE10').build();
console.log(order);
```

Expected output:

```
{ items: [ { name: 'pen', qty: 2 } ], coupon: 'SAVE10' }
```

Use a factory when an object has a few fields. Use a builder when there are many optional steps. The test data lesson `s13-builders-pairwise` gives you a hands-on builder.

> **Common mistake:** adding a pattern before you feel the pain. Copy code twice. On the third copy, make a factory.

In plain English: a factory makes a ready object. A builder makes one in steps.

{{check:s12-solid-patterns-quiz:q4}}

## Check yourself

{{check:s12-solid-patterns-quiz:q5}}

> **Interview connection:** "Where do you use SOLID in a test framework?" A good answer gives small examples. One class per page (single responsibility). New locator strategies added without edits (open and closed). A child page that keeps the parent's promise (Liskov). Small interfaces (segregation). Page and helpers passed in from outside (dependency inversion).

## What you just unlocked

You can say what each SOLID letter means in test code. You can use a factory and a builder, and refactor a class to one job. Next: lint, format and dependencies keep a whole framework tidy.
