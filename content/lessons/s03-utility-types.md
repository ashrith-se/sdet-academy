> **Mission:** By the end you can make new types from old ones with `Partial`, `Pick`, `Omit` and `Record`. You can use `keyof`, `typeof` and indexed access. You can write a typed test-data builder.

**Hook:** Your `User` interface has eight fields. Tests need a "create user" payload (no id yet), a "user summary" (id and email only), and a "patch" (any subset). You could copy and paste three almost identical interfaces. Then, when `User` gets a new field, two copies are silently out of date. **Utility types** solve this. They *make* the variants from `User`, so the variants update themselves.

## Concept 1: utility types, the shape-transforming machines

A utility type is a generic type that **takes a type in and gives a changed type back**.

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

> **Analogy:** Think of **cookie cutters**. `Pick` cuts out only the shapes you choose. `Omit` cuts out the shapes you name and leaves them behind. `Partial` makes every cut-out dashed, which means "optional". `Readonly` laminates it. The original dough (`User`) never changes.

| Utility | Use in test code |
|---|---|
| `Partial<T>` | `makeUser({ admin: true })`: override just some defaults |
| `Pick<T, K>` | `UserSummary`: only the fields a report needs |
| `Omit<T, K>` | `NewUser`: the payload before the server adds `id` |
| `Readonly<T>` | shared fixtures nobody should mutate |
| `Record<K, V>` | lookup tables where every key must be present |

Use `Record` for **complete tables**. `Record<Status, string>` fails to compile if you forget one status. So when you add a status later, the compiler shows you every table to update.

> **Common mistake:** using `Partial<User>` as a return type when the result has all fields. Every caller then has to check for `undefined` again. Use `Partial` for *inputs*. Use the full type for *results*.

{{exercise:s03-utility-types-builder}}

{{exercise:s03-utility-types-record}}

## Concept 2: `keyof`, `typeof` and indexed access

Three small operators that make types follow your code:

- **`keyof T`**: the property names of T, as a union of literal types. `keyof User` is `"id" | "email" | "name" | "admin"`.
- **`T[K]`** (indexed access): the type of property `K` in `T`. `User["email"]` is `string`.
- **`typeof value`** written where a *type* is expected: the type TypeScript worked out for a value. This is not the same as the check `typeof x === "string"`, but it uses the same word.

```diagram
  const config = { baseUrl: "http://...", retries: 2 }

  typeof config           ->  { baseUrl: string; retries: number }
  keyof typeof config     ->  "baseUrl" | "retries"
  (typeof config)["retries"] -> number
```

> **Analogy:** Think of a filing cabinet.
> - `keyof` is the list of drawer labels.
> - `T[K]` is what one drawer holds.
> - `typeof` is a photo of a cabinet you already own, so you can reuse its layout.

Together, they let you write a getter that cannot have a typo:

```ts
function getField<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }
getField(user, "email")   // string
getField(user, "mail")    // ERROR: Argument of type '"mail"' is not assignable to parameter of type '"id" | "email"'
```

This is also the line from the unions lesson: `type Role = (typeof Role)[keyof typeof Role]` reads "the type of the object's values".

{{exercise:s03-utility-types-operators}}

{{check:s03-utility-types-quiz:q4}}

## Debug mission: four type-level slips

Each message names the line with the problem. Read the messages as clues.

{{exercise:s03-utility-types-debug}}

> **Root causes:**
> - `Pick` only accepts real keys. `"mail"` is not one.
> - A `Partial<User>` cannot be used as a `User`, because fields might be missing. Spread the original object first, then add the changes.
> - A `Record` over a union must contain every key.
> - You cannot assign to a `Readonly` object. Give it the right value when you create it.

## Boss challenge: a typed data-builder kit

Build a data builder with generics and utility types. The type tests at the bottom of the file make the compiler an extra judge.

{{exercise:s03-utility-types-boss}}

## Check yourself

> **Interview connection:** "What are `Partial`, `Pick`, `Omit` and `Record`?"
> A good answer names each one and gives a use in test code. Examples: builder overrides, report rows, a payload without an id, and complete lookup tables. It also says they are built from generics and mapped types, which come in the next lesson.
>
> "How would you type a function that reads a property by name?" `<T, K extends keyof T>(obj: T, key: K): T[K]`.

## What you just unlocked

The standard utility types, `keyof`, `typeof` and indexed access, and a reusable builder pattern. Next: look inside these types with **mapped, conditional and template literal types**.
