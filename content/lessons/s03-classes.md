> **Mission:** By the end you can write a typed class with access modifiers, extend an abstract base class, use static members, choose composition over inheritance, and sketch a typed page object.

**Hook:** Your UI test suite has the login steps copy-pasted into forty tests. When the Login button gets a new id, you edit forty files. A **page object** (one class that knows how to drive one page) turns forty edits into one. Classes are the tool, and TypeScript makes the rules (who may touch what) explicit.

## Concept 1: classes, constructors and access modifiers

A **class** is a blueprint; `new LoginTracker("a@example.test")` stamps out an **object** (an instance) with its own data. Parts of a class:

- **fields**: the data (`email`, `failures`),
- **constructor**: runs once on `new`; sets the fields up,
- **methods**: behaviour (`recordFailure()`).

Strict mode requires every field to be assigned by the end of the constructor (otherwise `Property 'email' has no initializer and is not definitely assigned in the constructor`).

**Access modifiers** say who may use a member:

| Modifier | Who can use it |
|---|---|
| `public` (default) | everyone |
| `protected` | the class and its subclasses |
| `private` | the class only |
| `readonly` | anyone may read; it can only be assigned in the constructor |

```diagram
   class LoginTracker
   +----------------------------------+
   | readonly email      <- everyone can read, nobody can change
   | private failures    <- only methods inside the class
   | recordFailure()     <- public
   | isLocked()          <- public
   +----------------------------------+
   t.failures = 0   ->  ERROR TS2341: Property 'failures' is private ...
```

> **Analogy:** A class is a **shop**. `public` is the shop floor, `protected` is the staff-only corridor shared with sister branches (subclasses), `private` is the till behind the counter, and `readonly` is the price tag: everyone reads it, nobody scribbles on it.

**Two honest caveats.** (1) `private` and `protected` are *compile-time* checks. After type stripping a `private` field is an ordinary property. JavaScript's own `#name` fields are private at runtime too. (2) TypeScript offers a shortcut, `constructor(private email: string) {}`, that declares **and** assigns a field in one go. It is a "parameter property" and, like `enum`, needs generated code, so Node's type stripper cannot run it. Declare the field and assign it in the constructor, as in this lesson: that works everywhere.

{{exercise:s03-classes-tracker}}

{{check:s03-classes-quiz:q2}}

## Concept 2: inheritance, composition, static and abstract

**Inheritance** (`class CartPage extends Page`) means "is a": the subclass gets everything from the parent and may add or override. Use `super(...)` to call the parent constructor when the subclass has its own constructor.

**Composition** means "has a": a class holds other objects as parts and delegates to them. For page objects this is usually the better default: a login page *has* a username field; it *is not* a field.

```diagram
   INHERITANCE  (is a)              COMPOSITION  (has a)

        Page                           LoginFlow
        /  \                              |  has
   LoginPage CartPage                  LoginPage ---- uses ---> Driver
```

> **Analogy:** Inheritance is **"a sports car is a car"**. Composition is **"a car has an engine"**. Deep family trees get brittle ("a hybrid sports estate car is a ...?"); parts that you can swap (a different engine, a fake driver in tests) keep tests flexible.

Two more modifiers:

- **`static`** members belong to the class itself, not to each object: `Page.pagesCreated`, `LoginPage.selectors`. Access them as `ClassName.member`. Reading them via an instance gives `Property 'total' does not exist on type 'Run'. Did you mean to access the static member 'Run.total' instead?`
- **`abstract`** classes are unfinished blueprints. They may declare `abstract` members that every concrete subclass **must** implement, and you cannot do `new` on them directly. The compiler tells you what is missing: `Non-abstract class 'CartPage' is missing implementations for the following members of 'Page': 'path', 'title'.`

{{exercise:s03-classes-pages}}

> **Common mistake:** building a three-level inheritance tree "to reuse code". If the child only needs a helper from the parent, pass the helper in (composition) rather than inheriting everything.

## Debug mission: three access violations

The compiler is the building's security guard: it names the door you tried and the rule you broke.

{{exercise:s03-classes-debug}}

> **Root causes:** a `readonly` field cannot be reassigned after construction; `protected` members are hidden from outside code (expose behaviour through a public method, not the raw field); `static` members live on the class (`Run.total`), not on instances.

## Boss challenge: a typed page-object skeleton

Combine everything: abstract base, subclass, static selectors, a private helper idea, and a composed `LoginFlow`. A fake driver in the hidden tests checks the exact order of actions.

{{exercise:s03-classes-boss}}

## Check yourself

> **Interview connection:** "Inheritance or composition for page objects?" A good answer: a small shared base (driver, path) is fine, but pages should *compose* components (header, form, table) rather than inheriting them; it keeps classes small and lets tests substitute fakes. "What do `private` and `protected` guarantee?" Compile-time encapsulation only; use `#field` for runtime privacy.

## What you just unlocked

Typed classes, access modifiers, `abstract`, `static`, composition vs inheritance, and a page-object skeleton that Playwright tests will later reuse. Next: **modules and type assertions**, including why `as` is risky and what to use instead.
