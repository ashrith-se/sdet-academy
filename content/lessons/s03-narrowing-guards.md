> **Mission:** By the end you can turn a vague type into a precise one with checks. You can read an API response safely. You can write your own type guard.

**Hook:** Your test fetches `/api/todos` and does `body.todos[0].title`. Yesterday the server returned an error body `{ "error": "token expired" }` and your test died with `Cannot read properties of undefined (reading '0')`. Not wrong, but a terrible message. A test that **checks what it got** before using it fails with "response had no todos array", which is the message you want at 2 a.m.

## Concept 1: narrowing, the compiler follows your `if`

**Narrowing** means a check makes a type more specific inside a block. The compiler follows your code step by step, like a detective following clues.

```diagram
 function f(v: string | string[] | undefined) {
     // v: string | string[] | undefined
     if (v === undefined) return 0;
     // v: string | string[]               <- undefined ruled out
     if (typeof v === "string") return v.split(",").length;
     // v: string[]                        <- only the array is left
     return v.length;
 }
```

> **Analogy:** Narrowing is **a game of "Guess Who?"**. Each check flips down some faces. When one face is left, you can use that person's features.

The checks the compiler understands:

| Check | Narrows | Example |
|---|---|---|
| `typeof x === "string"` | primitives (`string`, `number`, `boolean`, `undefined`...) | `typeof n === "number"` |
| `x === undefined`, `x !== null` | removes "nothing" | `if (hit === undefined) return` |
| `Array.isArray(x)` | arrays | `Array.isArray(v)` |
| `x instanceof Error` | classes | `e instanceof Error` |
| `"token" in x` | which member of an object union has a key | `"token" in r` |
| `x.kind === "circle"` | discriminated unions (below) | `shape.kind` |
| truthiness `if (x)` | removes `null` and `undefined`, **and also** `0`, `""` and `false` | be careful |

> **Common mistake:** `if (!count)` to mean "count is missing". It is also true for `0`. Write `count === undefined` when zero is a real value.

{{exercise:s03-narrowing-guards-narrow}}

## Concept 2: discriminated unions and exhaustiveness

When every member of a union has a **tag** property with a different literal value, checking the tag narrows the whole object. This pattern is good for API results. A response is a success *or* an error, never half of each.

```ts
type ApiResult = { status: "ok"; data: string[] } | { status: "error"; message: string };
```

```diagram
          ApiResult
         /         \
 {status:"ok"}   {status:"error"}
   .data           .message
        if (r.status === "ok") -> r.data allowed, r.message not
```

> **Analogy:** The tag is the **colour of a folder**. Green folders hold receipts. Red folders hold complaint letters. Check the colour and you know what is inside.

**Exhaustiveness with `never`.** If a `switch` handles every tag, nothing is left, and the leftover type is `never`. Passing the leftover to a function that takes `never` makes the compiler fail the moment someone adds a new tag and forgets to handle it. Remember from the special types lesson: `never` means "cannot happen".

The compiler's message names the missing case: `Argument of type '{ kind: "tri"; b: number; }' is not assignable to parameter of type 'never'`. This is a useful clue.

{{exercise:s03-narrowing-guards-variants}}

{{check:s03-narrowing-guards-quiz:q4}}

## Concept 3: type guards, and `unknown` or `any` for outside data

Sometimes the built-in checks are not enough. Then write your own **type guard**. A type guard is a function whose return type is a **type predicate** (`x is User`). If it returns `true`, the compiler treats the argument as a `User` from then on.

```ts
function isUser(x: unknown): x is User { /* real checks here */ }
if (isUser(body)) body.email   // allowed
```

```diagram
   unknown  -->  isUser(x) ?  --true-->  User     (compiler trusts your function)
                          \--false-->  still unknown
```

> **Analogy:** A type guard is a **security guard** who checks ID at the door. The building trusts the guard. A guard who lets everyone in makes the whole building unsafe.

The compiler **believes** the predicate, even if the function body is wrong. So a guard must check every field. Give it its own tests.

**`unknown` or `any` for outside data.** Compare two ways to read a response body:

| | `any` | `unknown` + guard |
|---|---|---|
| Compiles with no checks | yes | no: forces you to check |
| Typo `body.todso` | compiles | compile error |
| Server changes shape | wrong value deep inside | clear error at the boundary |

In a `catch (e)` block, strict mode makes `e` an `unknown`. It could be anything, even a thrown string. So write `e instanceof Error` before you read `.message`.

{{exercise:s03-narrowing-guards-guard}}

## Debug mission: three kinds of surprise

Two compiler errors and one bug the compiler cannot see. The compiler explains its own errors. For the hidden bug, use your brain and the failing test.

{{exercise:s03-narrowing-guards-debug}}

> **Root causes:**
> 1. `r.token` is read from a union where only one member has it. Use `"token" in r`.
> 2. `!n` is true for `0`.
> 3. `catch (e)` gives you `unknown`. Narrow it with `instanceof Error`.

## Boss challenge: parse an API response you cannot trust

Receive an `unknown` value. Check it with a guard. Return a result that tells the truth. Think about three cases: `null`, a missing list, and one broken item among good ones.

{{exercise:s03-narrowing-guards-boss}}

## Check yourself

> **Interview connection:** "How do you handle an API response when you do not control its shape?"
> A good answer:
> - Type it as `unknown`, not `any`.
> - Check it with a type guard or a schema library.
> - Throw or return a clear error right there.
> - After the check, use the exact type.
>
> "What is a discriminated union?" It is a union of object types that share a tag property with literal values. Checking the tag narrows the rest.

## What you just unlocked

You can narrow with `typeof`, `in`, `instanceof`, equality and tags. You can check every case with `never`. You can write your own type guards. You can read outside data safely. Next: **generics**, the reusable moulds.
