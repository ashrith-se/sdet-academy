> **Mission:** By the end you can describe the shape of API responses and test data with `type` and `interface`, mark fields optional or readonly on purpose, and type functions (including callbacks).

**Hook:** The shop API returns a product. Your test reads `product.prcie` (typo) and compares it to a number. In JavaScript you get `undefined`, and a confusing failure ten lines later. If you had *described* what a product looks like, the compiler would have underlined `prcie` the moment you typed it.

## Concept 1: describing a shape (`type` and `interface`)

A **shape** says which properties an object has and what type each one is. TypeScript gives you two tools:

```ts
interface Product { id: number; name: string; price: number }
type ProductAlias = { id: number; name: string; price: number };   // same idea
```

```diagram
   Product (the blueprint)            { id: 1, name: "Mug", price: 9.5 }   ok
   +------------------------+         { id: 1, name: "Mug" }              MISSING price
   | id    : number         |         { id: 1, name: "Mug", price: 9.5,
   | name  : string         |           color: "red" }                    EXTRA color (typo guard)
   | price : number         |
   +------------------------+
```

> **Analogy:** A shape is a **form with labelled fields**. Every required field must be filled in, and you cannot scribble in a field that does not exist on the form.

**`type` vs `interface`:** for plain object shapes they are almost interchangeable. `interface` can **extend** another (`interface Book extends Product { isbn: string }`) and can be re-opened by a second declaration (declaration merging, mostly useful for library authors). `type` can also name things an interface cannot: unions (next lesson), tuples and function types. A practical rule: use `interface` for object shapes you extend, `type` for everything else, and be consistent inside a project.

The compiler also checks object literals strictly: a **missing** property is an error (`Property 'price' is missing in type ...`), and so is an **extra** one (`Object literal may only specify known properties`). That second check catches typos in test data.

{{exercise:s03-object-shapes-shape}}

{{check:s03-object-shapes-quiz:q1}}

## Concept 2: optional and readonly properties

- `nickname?: string` : the field **may be absent**. Reading it gives `string | undefined`, so you must handle the missing case.
- `readonly email: string` : the field can be set when the object is created but never reassigned. The compiler says `Cannot assign to 'email' because it is a read-only property.`

```diagram
  interface Credentials {
     readonly email: string        set once, then look but do not touch
     rememberMe?: boolean          may be missing  -> boolean | undefined
  }
```

> **Analogy:** `readonly` is a **laminated name badge**: you can read it all day but you cannot write on it. `?` is a **"if applicable" box** on a form: it can be left blank.

`readonly` is purely a compile-time promise: once the types are erased, nothing stops a plain JavaScript caller. It still catches your own mistakes, and it nudges you toward returning a **copy** (`{ ...c, email }`) rather than mutating the input, which is a habit that prevents hard-to-find test-data bugs.

{{exercise:s03-object-shapes-optional}}

> **Common mistake:** `if (u.nickname)` to test presence. It also rejects the empty string `""`. Use `u.nickname !== undefined` or `??` when `""` is a legitimate value.

## Concept 3: typing functions and callbacks

A function type lists its parameters and return type: `(value: string) => boolean`. Name it with `type` to reuse it:

```ts
type Validator = (value: string) => boolean;
const notEmpty: Validator = (value) => value.length > 0;   // value is inferred as string
```

Give the *variable or return type* the function type and TypeScript fills in the parameter types of the arrow function for you (**contextual typing**). Errors you will see: `Parameter 'path' implicitly has an 'any' type` (nothing told TS what it is) and `Type '(n: number) => true' is not assignable to type 'Validator'` (the function's parameter does not fit).

```diagram
   Validator = ( string ) ---> boolean
                  ^              ^
        what goes in       what comes out
```

> **Analogy:** A function type is the **socket shape on a plug board**: whatever you plug in must have the right pins in (parameters) and deliver the right current out (return type).

{{exercise:s03-object-shapes-functions}}

## Debug mission: the user the API would never send

You will see why the compiler's strict reading of object literals is a gift: three errors, each a real test-data bug.

{{exercise:s03-object-shapes-debug}}

> **Root causes:** `Nickname` (capital N) is a different property from `nickname`, so the real field would have stayed empty; `{ id: 8 }` is not a valid `ApiUser` (no email); and `nickname` is optional, so `u.nickname.toUpperCase()` crashes for those users.

## Boss challenge: model a test case

Design the types yourself, then write the helpers. Read the instructions twice: optional means *absent*, not `undefined`-valued.

{{exercise:s03-object-shapes-boss}}

## Check yourself

> **Interview connection:** "Interface or type alias?" A good answer: for object shapes they overlap; interfaces extend cleanly and support declaration merging, types handle unions, tuples and function types; I follow the project convention. Follow-up: "What does `readonly` guarantee?" Compile-time protection only, not runtime immutability.

## What you just unlocked

Describing API and test-data shapes, optional and readonly fields, and typed callbacks. Next: **unions** (this *or* that), **literal types** and the enum question.
