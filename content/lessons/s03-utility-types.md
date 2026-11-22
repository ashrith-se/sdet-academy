> **Mission:** By the end you can derive new types from existing ones with `Partial`, `Pick`, `Omit`, `Record`, `Readonly`, `keyof`, `typeof` and indexed access, and use them to write a typed test-data builder.

**Hook:** Your `User` interface has eight fields. Tests need a "create user" payload (no id yet), a "user summary" (id and email only), and a "patch" (any subset). Copy-pasting three near-identical interfaces means that when `User` gains a field, two copies silently go stale. **Utility types** let you *derive* the variants so they update themselves.

## Concept 1: utility types, the shape-transforming machines

Utility types are generic types that **take a type in and give a modified type out**.

```diagram
                       User { id, email, name, admin }
                          |
   Partial<User>          |  every field optional           { id?, email?, name?, admin? }
   Required<User>         |  every field required
   Readonly<User>         |  every field readonly
   Pick<User,"id"|"email">|  keep just these               { id, email }
   Omit<User,"id">        |  drop these                    { email, name, admin }
   Record<Status, number> |  an object with one entry per Status key
```

> **Analogy:** Think of **cookie cutters and a stamp press**. `Pick` cuts out just the shapes you choose, `Omit` punches holes where you point, `Partial` makes every cut-out dashed ("optional"), `Readonly` laminates it. The original dough (`User`) is never changed.

| Utility | Use in test code |
|---|---|
| `Partial<T>` | `makeUser({ admin: true })`: override just some defaults |
| `Pick<T, K>` | `UserSummary`: only the fields a report needs |
| `Omit<T, K>` | `NewUser`: the payload before the server adds `id` |
| `Readonly<T>` | shared fixtures nobody should mutate |
| `Record<K, V>` | lookup tables where every key must be present |

`Record` is the one to remember for **complete tables**: `Record<Status, string>` fails to compile if you forget one status, so adding a status later shows you every table to update.

> **Common mistake:** `Partial<User>` as a return type when you really have all fields. It forces every caller to re-check for `undefined`. Use `Partial` for *inputs*, the full type for *results*.

{{exercise:s03-utility-types-builder}}

{{exercise:s03-utility-types-record}}

## Concept 2: `keyof`, `typeof` and indexed access

Three small operators that make types follow your code:

- **`keyof T`**: the union of T's property names as literal types. `keyof User` is `"id" | "email" | "name" | "admin"`.
- **`T[K]`** (indexed access): the type of property `K` in `T`. `User["email"]` is `string`.
- **`typeof value`** in a *type* position: the type TypeScript inferred for a runtime value. Not the same as the runtime `typeof x === "string"` check, though it reuses the word.

```diagram
  const config = { baseUrl: "http://...", retries: 2 }

  typeof config           ->  { baseUrl: string; retries: number }
  keyof typeof config     ->  "baseUrl" | "retries"
  (typeof config)["retries"] -> number
```

> **Analogy:** `keyof` is **the list of drawer labels on a filing cabinet**, `T[K]` is **what a given drawer holds**, and `typeof` is **photographing a cabinet you already own** to reuse its layout.

Together they give you the classic typo-proof getter:

```ts
function getField<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }
getField(user, "email")   // string
getField(user, "mail")    // ERROR: Argument of type '"mail"' is not assignable to parameter of type '"id" | "email"'
```

This is also where the recipe from the unions lesson comes from: `type Role = (typeof Role)[keyof typeof Role]` reads "the type of the object's values".

{{exercise:s03-utility-types-operators}}

{{check:s03-utility-types-quiz:q4}}

## Debug mission: four type-level slips

Each message names the guilty line. Read them as clues, not as insults.

{{exercise:s03-utility-types-debug}}

> **Root causes:** `Pick` only accepts real keys (`"mail"` is not one); `Partial<User>` is not assignable to `User` because fields might be missing, so spread the original under the changes; a `Record` over a union must contain every key; and `Readonly` objects cannot be assigned to, so create them with the right value from the start.

## Boss challenge: a typed data-builder kit

The practice task from the curriculum: a data builder built with generics and utility types. The type tests at the bottom make the compiler an extra judge.

{{exercise:s03-utility-types-boss}}

## Check yourself

> **Interview connection:** "What are `Partial`, `Pick`, `Omit` and `Record`?" A good answer names each, gives a test-code use (builder overrides, report rows, payload without id, complete lookup tables), and mentions they are built from generics and mapped types, which you will meet in the next lesson. "How would you type a function that reads a property by name?" `<T, K extends keyof T>(obj: T, key: K): T[K]`.

## What you just unlocked

The standard utility types, `keyof`, `typeof` and indexed access, and a reusable builder pattern. Next: peek under the hood with **mapped, conditional and template literal types**.
