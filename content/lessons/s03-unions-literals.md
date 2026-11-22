> **Mission:** By the end you can write "this value is one of several things" with union and literal types. You can combine shapes with intersections. You can choose between an `enum` and its alternatives.

**Hook:** A test helper takes a browser name as `string`. Someone passes `"chrome"` instead of `"chromium"`, the helper silently falls into its default branch, and a whole nightly run tests the wrong browser. If the parameter had said "one of exactly these three names", the typo would never have compiled.

## Concept 1: unions, the either-or ticket

A **union** `A | B` says "this value is an A **or** a B". Read `|` as "or".

```ts
type TestId = string | number;     // "login-7" or 42
```

> **Analogy:** A union is an **either-or ticket**: "admit one: adult *or* child". Until the doorman looks at the ticket, he can only rely on what is true for both kinds.

```diagram
   TestId = string | number
              |         |
           "login-7"    42
   id.toUpperCase()   ERROR: not on number
   id.toString()      OK  (exists on both)
   if (typeof id === "string") { id.toUpperCase() }   OK: narrowed to string
```

You may use only what **every** member of the union supports. To use more, **narrow** the type with a check such as `typeof`, `===` or `in`. The next lesson explains this in detail.

{{exercise:s03-unions-literals-union}}

## Concept 2: literal types, enums and their alternatives

A **literal type** is a type with exactly one value, such as `"pass"` or `404`. Put several in a union to make a closed list:

```ts
type Browser = "chromium" | "firefox" | "webkit";
```

> **Analogy:** A literal union is a **multiple-choice answer sheet**. You may tick only one of the printed boxes. If you write in "chrome", the sheet is rejected at once.

```diagram
  let b: Browser = "firefox"   ok
  let b: Browser = "chrome"    ERROR TS2322: Type '"chrome"' is not assignable to type 'Browser'.
```

**Widening, a common trap.** `const m = "GET"` has the type `"GET"`. But `let m = "GET"` is widened to `string`, because a `let` may change later. If you pass the `let` to a function that wants `"GET" | "POST"`, it fails.

Three fixes: use `const`, write the type yourself, or add `as const`.

**Enums.** TypeScript has an `enum` keyword. It makes a named set of constants:

```ts
enum Role { Admin = "admin", Tester = "tester" }   // NOT usable in this academy's exercises
```

An enum is unusual. Almost everything else in TypeScript is erased. An enum needs **extra JavaScript code** (an object) when the program runs.

Node's built-in type stripping only *erases* types. So it cannot run enums. It also cannot run `namespace` or constructor parameter properties.

Real projects that use `tsc`, a bundler or Playwright's own transpiler can use enums. Many teams still avoid them. They use one of these instead:

| Alternative | Looks like | Notes |
|---|---|---|
| **Literal union** | `type Role = "admin" \| "tester"` | simplest; no runtime object |
| **`as const` object** | `const Role = { Admin: "admin" } as const` | gives you `Role.Admin` plus a type, plain JavaScript |

To turn an `as const` object into a union type, write this: `type Role = (typeof Role)[keyof typeof Role]`. Read it as "the type of the object's values".

You will learn each piece of that line in the Generics and Utility Types lessons. For now, copy it as it is.

{{exercise:s03-unions-literals-literal}}

{{check:s03-unions-literals-quiz:q4}}

> **Common mistake:** typing options as `string` to "keep it flexible". You lose typo protection and the autocomplete list. For a fixed list of choices, use a literal union.

## Concept 3: intersections, combining shapes

An **intersection** `A & B` means "everything A requires **and** everything B requires". A union allows more kinds of values. An intersection asks for more properties.

```diagram
   Named           Stamped            Named & Stamped
   +--------+      +-----------+      +----------+-----------+
   | name   |  &   | createdAt |  =   | name     | createdAt |
   +--------+      +-----------+      +----------+-----------+
```

> **Analogy:** An intersection is **"and" in a job advert**: you must hold a driving licence *and* a first-aid certificate. A union is "driving licence *or* bicycle".

Use in SDET work: add extra fields such as `id` and `createdAt` to any test-data shape, without rewriting the shape.

{{exercise:s03-unions-literals-intersect}}

## Debug mission: the string that was too wide

One simple `let` and one plain object are enough to widen literals to `string`. There are three errors, and they have one root cause.

{{exercise:s03-unions-literals-debug}}

> **Root cause:** TypeScript widens a literal when the value might change later (`let`, object properties). Fix it with `const`, with a type on the container, or with `as const`.

## Boss challenge: the bug triage board

Write types **and** behaviour. Priorities are literals. Bugs are an intersection. Ids are a union.

{{exercise:s03-unions-literals-boss}}

## Check yourself

> **Interview connection:** "Enum or union of string literals?"
> A good answer:
> - Literal unions (or `as const` objects) are plain JavaScript when the code runs, and they can be erased.
> - They give the same typo protection as an enum.
> - Enums generate extra code.
> - Numeric enums are loose. In older versions, any number can be assigned to them.
> - Some tools, such as Node's type stripping, cannot run enums.
> - I use enums only if the project already does.

## What you just unlocked

Unions, literal types, intersections and the enum alternatives. Next: **narrowing**, the skill that turns "might be anything" into "definitely this".
