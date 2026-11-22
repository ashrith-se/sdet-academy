> **Mission:** By the end you can write a class with a constructor, methods and private data, extend it, explain why `this` sometimes goes missing, and choose composition over inheritance when it makes the code simpler.

In Playwright test suites, the **Page Object** pattern wraps each page of the app in a class: `loginPage.login(email, password)` instead of ten raw clicks scattered across tests. Under the hood, a page object is an ordinary JavaScript class. This lesson teaches the class machinery, and the design lesson that matters most: *when to use inheritance, and when not to.*

## Concept 1: classes and constructors

A **class** is a blueprint for objects that bundle data (**properties**) with behaviour (**methods**). `new` builds an **instance** from the blueprint, and the `constructor` sets it up.

```js
class TestResult {
  #reason = "";                       // private field: only usable inside the class
  constructor(name, status = "pending") {
    this.name = name;                 // `this` = the new instance
    this.status = status;
  }
  fail(reason) {                      // a method
    this.status = "fail";
    this.#reason = reason;
    return this;                      // returning `this` allows chaining
  }
  get summary() {                     // a getter: used like a property, no ( )
    return `${this.name}: ${this.status}`;
  }
  static pending(name) {              // a static method: belongs to the class itself
    return new TestResult(name);
  }
}
const r = TestResult.pending("login").fail("timeout");
r.summary;   // "login: fail"
```

> **Analogy:** A class is a cookie cutter and instances are cookies. Each cookie has its own icing (properties), but they all know how to be eaten (methods) because they came from the same cutter.

```diagram
 class TestResult (blueprint)      instances (separate objects)
 +---------------------------+     r1 { name: "login", status: "fail" }
 | constructor(name, status) | --> r2 { name: "cart",  status: "pending" }
 | fail(reason)              |         each has its OWN data,
 | get summary               |         but shares the methods
 | static pending(name)      |
 +---------------------------+
```

Remember: `this` is the instance the method was called on. `#name` fields are truly private (a syntax error to touch from outside), `static` members are called on the class (`TestResult.pending(...)`), and a getter reads like a property.

{{exercise:s02-classes-basic-class}}

## Concept 2: inheritance

A class can **extend** another to reuse and specialise it. The child gets everything the parent has, and may **override** methods. Inside a child constructor you must call `super(...)` first, which runs the parent constructor.

```js
class Page {
  constructor(path) { this.path = path; }
  describe() { return `page at ${this.path}`; }
}
class LoginPage extends Page {
  constructor() { super("/login"); }                 // run Page's constructor
  describe() { return super.describe() + " (login)"; } // extend, do not replace
}
new LoginPage().describe();   // "page at /login (login)"
new LoginPage() instanceof Page; // true
```

> **Analogy:** A family recipe book. A child recipe says "make it like Grandma's cake, but add lemon". `super` is "do the grandma part".

```diagram
        Page            <- parent: path, describe()
         ^
         |  extends
     LoginPage          <- child: inherits path, overrides describe()
```

Use inheritance only for a genuine **"is a"** relationship (a LoginPage *is a* Page). Deep chains (A extends B extends C extends D) become brittle: changing the top breaks everything below.

{{exercise:s02-classes-inherit}}

A famous trap lives right here: **`this` is decided by how a function is called**, not where it is written. Detach a method from its object and `this` is lost.

```js
const c = new Clicker();
const onClick = c.click;   // method detached from c
onClick();                 // TypeError: Cannot read properties of undefined (reading 'count')
```

Fixes: wrap in an arrow (`() => c.click()`), use `c.click.bind(c)`, or define the method as an arrow-function property. This bites whenever a method is passed as a callback (`setTimeout(c.click, 10)`, `button.on("click", c.click)`).

{{exercise:s02-classes-lost-this}}

## Concept 3: composition over inheritance

**Composition** means building objects from smaller parts they *have*, rather than inheriting from a parent they *are*. The parts are passed in (this is called **dependency injection**: the class receives its helpers instead of creating them).

```js
class Checkout {
  constructor(pricing, logger) {   // HAS a pricing helper and a logger
    this.pricing = pricing;
    this.logger = logger;
  }
  total(items) {
    const sum = items.reduce((s, item) => s + this.pricing.priceOf(item), 0);
    this.logger.log(`total: ${sum}`);
    return sum;
  }
}
```

> **Analogy:** Lego. Inheritance is a pre-moulded toy: you get one fixed shape. Composition is a box of bricks: swap the wheels, keep the chassis.

```diagram
 inheritance:  AdminLoggingCheckout extends LoggingCheckout extends Checkout ...
 composition:  Checkout --has--> pricing
                        --has--> logger     (swap either, even for a FAKE in tests)
```

For testers composition is a superpower: in a test you hand the class a **fake** pricing or logger, no network, no real files. Ask "is it an X?" (inherit) or "does it use an X?" (compose). When in doubt, compose.

{{exercise:s02-classes-compose}}

## Boss challenge: a page object

Model a page-object-like `LoginPage`. It receives a `page` helper (a fake in the hidden tests) and exposes intent-revealing methods. The tests check that it never touches the page when the input is invalid and that its selectors stay private.

{{exercise:s02-classes-boss}}

## Check yourself

> **Interview connection:** "Composition over inheritance: what does it mean and why?" (Build behaviour by combining small objects the class holds, not by deep parent chains; it is more flexible, easier to test with fakes, and avoids fragile hierarchies.) "Why does `this` become `undefined` when you pass a method as a callback?" (Because `this` depends on the call site; bind it or use an arrow function.)

## What you just unlocked

Classes, inheritance, composition, and the page-object shape. Next: dates and regular expressions, two small tools that appear in nearly every real test suite.
