> **Mission:** By the end you can say "this value is one of several things" with union and literal types, combine shapes with intersections, and choose between an `enum` and its modern alternatives.

**Hook:** A test helper takes a browser name as `string`. Someone passes `"chrome"` instead of `"chromium"`, the helper silently falls into its default branch, and a whole nightly run tests the wrong browser. If the parameter had said "one of exactly these three names", the typo would never have compiled.

## Concept 1: unions, the either-or ticket

A **union** `A | B` says "this value is an A **or** a B". Read `|` as "or".

```ts
type TestId = string | number;     // "login-7" or 42
```

> **Analogy:** A union is an **either-or ticket**: "admit one: adult *or* child". The doorman can only rely on what is true for both kinds of ticket until he looks at which one it is.

```diagram
   TestId = string | number
              |         |
           "login-7"    42
   id.toUpperCase()   ERROR: not on number
   id.toString()      OK  (exists on both)
   if (typeof id === "string") { id.toUpperCase() }   OK: narrowed to string
```

You may use only what **every** member of the union supports. To use more, **narrow** with a check (`typeof`, `===`, `in`...): the next lesson goes deep on this.

{{exercise:s03-unions-literals-union}}

## Concept 2: literal types, enums and their alternatives

A **literal type** is a type with exactly one value: `"pass"` or `404`. Combine them in a union to create a closed list:

```ts
type Browser = "chromium" | "firefox" | "webkit";
```

> **Analogy:** A literal union is a **multiple-choice answer sheet**. You may only tick one of the printed boxes; writing in "chrome" is rejected on the spot.

```diagram
  let b: Browser = "firefox"   ok
  let b: Browser = "chrome"    ERROR TS2322: Type '"chrome"' is not assignable to type 'Browser'.
```

**Widening, the classic trap:** `const m = "GET"` has type `"GET"`, but `let m = "GET"` is widened to `string` (it may change). Passing the `let` to a function that wants `"GET" | "POST"` fails. Fixes: use `const`, annotate the type, or add `as const`.

**Enums.** TypeScript has an `enum` keyword that creates a named set of constants:

```ts
enum Role { Admin = "admin", Tester = "tester" }   // NOT usable in this academy's exercises
```

An enum is unusual: unlike almost everything else in TypeScript, it needs **extra generated JavaScript** (an object) at runtime. Node's built-in type stripping only *erases* types, so it cannot run enums (nor `namespace`, nor constructor parameter properties). Real projects compiled with `tsc`, a bundler or Playwright's own transpiler can use enums; many teams still avoid them and use:

| Alternative | Looks like | Notes |
|---|---|---|
| **Literal union** | `type Role = "admin" \| "tester"` | simplest; no runtime object |
| **`as const` object** | `const Role = { Admin: "admin" } as const` | gives you `Role.Admin` plus a type, plain JavaScript |

For the `as const` object, this recipe turns it into a union type: `type Role = (typeof Role)[keyof typeof Role]` (read: "the type of the object's values"). You will understand every piece of that line in the Generics and Type Operators lessons; for now use it as written.

{{exercise:s03-unions-literals-literal}}

{{check:s03-unions-literals-quiz:q4}}

> **Common mistake:** declaring options as `string` "to keep it flexible". You lose the typo protection and the autocomplete list. Prefer a literal union for fixed choices.

## Concept 3: intersections, combining shapes

An **intersection** `A & B` means "everything A requires **and** everything B requires". Where a union widens, an intersection narrows what is allowed.

```diagram
   Named           Stamped            Named & Stamped
   +--------+      +-----------+      +----------+-----------+
   | name   |  &   | createdAt |  =   | name     | createdAt |
   +--------+      +-----------+      +----------+-----------+
```

> **Analogy:** Intersection is **"and" on a job advert**: must hold a driving licence *and* a first-aid certificate. Union is "driving licence *or* bicycle".

Typical SDET use: add bookkeeping fields (`id`, `createdAt`) to any test-data shape without rewriting it.

{{exercise:s03-unions-literals-intersect}}

## Debug mission: the string that was too wide

One innocent `let` and a plain object literal are enough to widen literals to `string`. Three errors, one root cause.

{{exercise:s03-unions-literals-debug}}

> **Root cause:** TypeScript widens literals when a binding might change (`let`, object properties). Fix by using `const`, by annotating the container's type, or with `as const`.

## Boss challenge: the bug triage board

Types **and** behaviour: priorities as literals, bugs as an intersection, ids as a union.

{{exercise:s03-unions-literals-boss}}

## Check yourself

> **Interview connection:** "Enum or union of string literals?" A good answer: literal unions (or `as const` objects) are plain JavaScript at runtime, erasable, and give the same typo protection; enums generate runtime code, numeric enums are loose (any number assigns to them in older versions), and some tooling (such as Node's type stripping) cannot run them. I use enums only if the project already does.

## What you just unlocked

Unions, literal types, intersections and the enum alternatives. Next: **narrowing**, the skill that turns "might be anything" into "definitely this".
