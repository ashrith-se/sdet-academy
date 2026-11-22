> **Mission:** By the end you can read (and write simple) mapped, conditional and template literal types, so library types and compiler messages stop looking like alien text.

**Hook:** You hover over `Partial<User>` and see `{ id?: number; email?: string; ... }`. Where did that come from? And what is that strange error about `` `/api/${string}` ``? The answer is three small ideas: **loop over keys**, **choose with a ternary**, and **build text types**. This lesson is optional-depth: you will use these rarely, but you will read them often.

## Concept 1: mapped types, a `for` loop for keys

A **mapped type** creates an object type by looping over keys, exactly like `for (const key of keys)` but for types.

```ts
type Flags<T> = { [K in keyof T]: boolean };
```

```diagram
   Settings { dark: boolean; fontSize: number }
        |  for each key K in keyof Settings
        v
   Flags<Settings> { dark: boolean; fontSize: boolean }
```

> **Analogy:** A mapped type is a **photocopier with a filter**: it copies the form (same fields) but stamps a new type on each one. `Partial<T>` is the copier that adds "optional" to each field; `Readonly<T>` the one that adds "readonly".

Modifiers can be added or removed with `?`, `-?`, `readonly`, `-readonly`. For example `{ [K in keyof T]?: T[K] }` is `Partial<T>`. Remember the typo trap: the loop is `in keyof T`, not `in T`.

{{exercise:s03-advanced-types-mapped}}

## Concept 2: conditional and template literal types

A **conditional type** is a ternary for types: `T extends string ? A : B`. The keyword `infer` lets the check capture a piece: `T extends (infer E)[] ? E : T` means "if T is an array, give me its element type E".

```diagram
   IsString<"hi">      "hi" extends string ?   -> true
   IsString<number>    number extends string ? -> false
   ElementOf<string[]> string[] extends (infer E)[] ?  -> E = string
```

A **template literal type** builds text types like a template string: `` `/api/${string}` ``. Unions inside multiply out: `` `${"GET" | "POST"} /api/${string}` `` is "GET /api/..." or "POST /api/...". There are also helpers such as `Capitalize<"login">` which gives `"Login"`.

> **Analogy:** A conditional type is a **sorting machine with two chutes**: feed it a type and it routes to one of two outputs. A template literal type is a **stencil for text**: any word that fits the cut-out passes.

These are what make types like `Awaited<T>`, `ReturnType<F>` and `Partial<T>` possible. In test code you will meet them as ready-made utilities far more often than you will write them.

> **Common mistake:** thinking these types check data at runtime. They are erased like all types. They protect your *code*; to protect against bad *data* you still need a runtime check (a type guard).

{{exercise:s03-advanced-types-conditional}}

{{check:s03-advanced-types-quiz:q2}}

## Debug mission: three type-level typos

Type-level code gets the same kind of errors as ordinary code: a wrong name, a wrong loop, a wrong value. The same reading recipe works.

{{exercise:s03-advanced-types-debug}}

> **Root causes:** `[K in T]` loops over a type that is not a union of keys (fix: `keyof T`); `Route` was a typo for `Routes`; `number[]` extends `unknown[]`, so `IsArray<number[]>` is `true`.

## Boss challenge: typed event handlers

Combine a mapped type with **key remapping** (`as`) and a template literal type: turn event names into handler names, with the payload type following automatically.

{{exercise:s03-advanced-types-boss}}

## Check yourself

> **Interview connection:** "How is `Partial<T>` implemented?" A good answer: as a mapped type, `{ [K in keyof T]?: T[K] }`; similarly `Readonly` adds `readonly` and `Pick<T, K>` loops over only the chosen keys. "What is a conditional type?" A type-level ternary using `extends`, often with `infer`.

## What you just unlocked

You can read and write simple mapped, conditional and template literal types and you know they are compile-time only. Next: **classes** (access modifiers, inheritance, static and abstract members) and a typed page-object skeleton.
