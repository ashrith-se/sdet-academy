> **Mission:** By the end you can write one function or type that works for many types while keeping each use fully type-checked, and you can add constraints when "anything" is too much.

**Hook:** You write `firstUser(users: User[])`, then `firstProduct(products: Product[])`, then `firstOrder(...)`. Three copies of the same line. Writing `first(items: any[])` fixes the copying but throws away the type: now `first(users).emial` compiles. Generics give you one copy **and** the type back.

## Concept 1: generic functions, the reusable mould

A **generic** function has a **type parameter** (by convention `T`, for "type") written in angle brackets: `function first<T>(items: T[]): T | undefined`. Whatever array you pass in, `T` becomes that array's element type, and the result is typed to match.

```diagram
   first<T>( items: T[] ) : T | undefined

   first([1, 2, 3])        T = number   ->  number | undefined
   first(["a", "b"])       T = string   ->  string | undefined
   first(users)            T = User     ->  User | undefined
```

> **Analogy:** A generic is a **reusable mould**, like a muffin tray. The tray is one shape; pour in blueberry batter and you get blueberry muffins, pour in chocolate and you get chocolate ones. The tray never forgets what you poured.

TypeScript usually **infers** `T` from your arguments; you rarely write `first<string>(...)` by hand. Functions can have several type parameters (`pair<A, B>`), and the order does not matter for inference.

> **Common mistake:** `function first(items: any[]): any`. It compiles, but `first(["a"])` is `any` and everything after it is unchecked. If you catch yourself writing `any` in and `any` out, you want a generic.

**Proving you did not cheat.** In the exercises you will see lines such as `// @ts-expect-error`. It means: "the next line **must** be a compile error". With a proper generic, `const wrong: number | undefined = first(["a"])` is an error, so the directive is satisfied. With `any` it would compile, and the compiler would complain `Unused '@ts-expect-error' directive`. That is how the academy checks that you really wrote generics, using only the compiler.

{{exercise:s03-generics-first}}

## Concept 2: generic types and constraints

Types can be generic too. A response from an API might wrap any kind of data:

```ts
interface ApiResponse<T> { status: number; data: T }
const names: ApiResponse<string[]> = { status: 200, data: ["ada"] };
```

```diagram
   ApiResponse<T>                 ApiResponse<string[]>      ApiResponse<number>
   +--------------+               +-------------------+      +----------------+
   | status:number|      T:=      | status: number    |      | status: number |
   | data: [ T ]  | -----------> | data: string[]    |      | data: number   |
   +--------------+               +-------------------+      +----------------+
```

A bare `T` means "anything", so you can do nothing specific with it. A **constraint** narrows what is allowed: `T extends { length: number }` means "any type that at least has a numeric `length`". Strings and arrays qualify; numbers do not.

> **Analogy:** A constraint is the **"must be able to..." line on the mould's label**: "for trays that fit a standard oven". You can still pour any batter, but the tray itself must be oven-safe.

You can also give a type parameter a **default**, like a function default value: `type Result<T, E = string> = ...` means `Result<number>` is `Result<number, string>`.

{{exercise:s03-generics-response}}

{{check:s03-generics-quiz:q3}}

## Debug mission: the stack that forgot about nothing

Generic helpers love to fail in three classic ways: using a member the constraint never promised, forgetting that "nothing" is possible, and feeding the wrong type in. The compiler explains each one.

{{exercise:s03-generics-debug}}

> **Root causes:** (1) a bare `T` has no `length`; (2) `Array.pop()` is `T | undefined`, since an empty stack has no top; (3) `createStack<number>()` fixes `T` to `number`, so `"7"` is rejected, which is exactly the protection you wanted.

## Concept 3: generics in test code (real SDET use)

Generics show up everywhere you will write tests:

- `Promise<User>`, `Array<string>`, `Record<string, number>` and `Partial<User>` are all generic types from the standard library.
- A **data builder** `build<T>(defaults: T, overrides: Partial<T>): T` creates test objects (next lesson).
- A **Result** type models "value or error" instead of throwing: `Result<User, string>`.

```diagram
   Result<T, E>
      |-- { ok: true,  value: T }
      '-- { ok: false, error: E }     <- same tagged-union idea as the narrowing lesson
```

> **Analogy:** `Result<T, E>` is a **parcel with two possible tags**: "delivered, contents inside" or "returned, reason inside". Both are the same box.

## Boss challenge: a Result<T> toolkit

Write the whole kit generically. The bottom-of-file type tests ensure the compiler agrees you used real generics.

{{exercise:s03-generics-boss}}

## Check yourself

> **Interview connection:** "What are generics and when would you use them in test code?" A good answer: they let one function or type work with many types while preserving the specific type, such as a typed `fetchJson<T>` or a data builder; versus `any`, they keep refactoring and autocomplete working; constraints (`extends`) limit what `T` may be.

## What you just unlocked

Generic functions, generic types, constraints, defaults, and a compiler-checked way to prove you avoided `any`. Next: the standard **utility types** (`Partial`, `Pick`, `Omit`, `Record`, `Readonly`) and the type operators `keyof`, `typeof` and indexed access.
