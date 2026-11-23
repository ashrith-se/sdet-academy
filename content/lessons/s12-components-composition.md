> **Mission:** By the end you can build a page from small parts. You can say when a base page helps and when it hurts. You can name the SOLID ideas.

**Time:** about 16 minutes. **Needs:** `s12-pom-basics`.

## Code you will see

| You see | It means |
|---|---|
| `class A extends B` | A is a child of B. It gets everything B has. |
| `new NavBar(page)` | makes one NavBar object that uses `page` |
| `this.nav = new NavBar(page)` | the class keeps the NavBar as a part of itself |
| `root.getByRole('link', ...)` | searches only inside `root`, not the whole page |

## Hook

Tom has seven page classes. All of them extend `BasePage`. `BasePage` started with two helpers. Now it has 40. Nobody dares to change it, because seven pages might break.

This lesson shows a calmer design.

## Concept 1: component objects

Many pages share the same parts: a top menu, a cart badge, a message box. Writing those parts into every page class means copying code again.

A **component object** is a small class for one repeated part of a page. It gets a **root** locator. The root points at that part. Every search starts inside the root.

```ts
export class NavBar {
  private root: Locator;
  constructor(root: Locator) { this.root = root; }
  async goTo(linkName: string) {
    await this.root.getByRole('link', { name: linkName }).click();
  }
}
```

Use it like this: `new NavBar(page.getByRole('navigation')).goTo('Shop')`. The click happens inside the navigation only. A link called Shop in the footer is ignored.

```diagram
  page
   +-- navigation  <-- NavBar(root)
   +-- main content
   +-- status area <-- Toast(root)
```

> **Analogy:** a LEGO brick. You build the menu brick once. Then every page clicks the same brick on.

In plain English: a component object is a page object for a part of a page.

{{exercise:s12-components-composition-quick}}

{{check:s12-components-composition-quiz:q1}}

## Concept 2: base pages, inheritance and composition

A **base page** is a parent class. Other page classes extend it to reuse its helpers. This is **inheritance**.

```ts
class BasePage { open(path) {...}  waitForToast() {...} }
class LoginPage extends BasePage { ... }
class ShopPage extends BasePage { ... }
```

A base page is good when the shared code is small and every page really needs it. A common example is `open()`.

It gets bad when it grows. Every child page carries all helpers, even the ones it never uses. A change in the parent can break every child. A child cannot choose a different parent.

**Composition** means a class holds other objects as parts and uses them. A `ShopPage` has a `NavBar` and has a `Toast`. It does not extend them.

```diagram
  INHERITANCE                 COMPOSITION
  BasePage                    ShopPage ---has a--> NavBar
    ^    ^                             ---has a--> Toast
  Login  Shop                 OrdersPage ---has a--> NavBar
  (is a)                      (parts are shared, pages stay small)
```

A simple saying helps. Use inheritance for "is a". Use composition for "has a". A `ShopPage` has a menu. It is not a menu.

Another danger is a **shared object**. If a part is made once for the whole program, two pages can end up using the same object. Then one page reads the data of another page. The Debug mission shows this. Always build parts inside the constructor, from the page you were given.

In plain English: prefer small parts that a page holds, over a big parent that a page inherits.

{{check:s12-components-composition-quiz:q2}}

## Debug mission

The cart badge shows the count of the wrong page. Find what is shared by mistake.

{{exercise:s12-components-composition-debug}}

The cause: `badge` lived outside the class. It was created once, for the first page. Every later page reused it. Parts must be created per page, inside the constructor.

## Concept 3: keep it small and simple (SOLID and patterns)

**SOLID** is a set of five design ideas. You do not need all of them on day one. Three help test code a lot:

| Idea | In test code |
|---|---|
| **S**ingle responsibility: one reason to change | A page class knows ONE page. A `NavBar` knows only the menu. |
| **O**pen for extension, closed for edits | Add a new component without editing old ones. |
| **D**ependency inversion: a class gets what it needs from outside | A page receives `page` from outside. It does not make its own browser. |

The other two are Liskov (a child must work wherever its parent works) and Interface segregation (do not force a class to carry methods it never uses).

Useful patterns, in short:
- **Factory**: a function that builds ready objects (you meet it in the test data lessons).
- **Builder**: step-by-step creation of one object.
- **Fixture / dependency injection**: the test runner gives each test the objects it needs. Playwright fixtures do this.

Two warnings:
- **Giant page class**: one class with dozens of methods for many pages. Split it by page and by component.
- **Over-abstraction**: layers that nobody needs, such as `AbstractBaseElementWrapperFactory`. If a new teammate cannot explain a class in one sentence, it is too clever. Add structure only when you feel real pain from copying.

In plain English: small classes with one job each, built from the outside, and no clever layers.

{{check:s12-components-composition-quiz:q3}}

## Mini boss

`ShopPage` should be built from a `NavBar` and a `Toast`, with no parent class. `OrdersPage` already shows the pattern.

{{exercise:s12-components-composition-boss}}

## Check yourself

{{check:s12-components-composition-quiz:q4}}

> **Interview connection:** "Inheritance or composition for page objects?" A good answer: composition is usually safer. Shared parts become small components that pages hold. A small base class is fine for one or two truly shared helpers. Explain the cost of a big base class: one change can break every page. Mention that SOLID guides you but does not force extra layers.

## What you just unlocked

You can design pages from reusable parts and see when a base class has grown too big. Next: the folders, helpers and logging that make a whole framework.
