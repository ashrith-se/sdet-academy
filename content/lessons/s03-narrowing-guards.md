> **Mission:** By the end you can turn a vague type ("string or number or undefined", "unknown") into a precise one using checks the compiler understands, and you can safely read an API response you have never seen before.

**Hook:** Your test fetches `/api/todos` and does `body.todos[0].title`. Yesterday the server returned an error body `{ "error": "token expired" }` and your test died with `Cannot read properties of undefined (reading '0')`. Not wrong, but a terrible message. A test that **checks what it got** before using it fails with "response had no todos array", which is the message you want at 2 a.m.

## Concept 1: narrowing, the compiler follows your `if`

**Narrowing** means a check makes a type more specific inside a block. The compiler watches the flow of your code, like a detective following clues.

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

> **Analogy:** Narrowing is **a game of "Guess Who?"**: every check flips down some faces until only one candidate remains, and then you may use that candidate's features.

The checks the compiler understands:

| Check | Narrows | Example |
|---|---|---|
| `typeof x === "string"` | primitives (`string`, `number`, `boolean`, `undefined`...) | `typeof n === "number"` |
| `x === undefined`, `x !== null` | removes "nothing" | `if (hit === undefined) return` |
| `Array.isArray(x)` | arrays | `Array.isArray(v)` |
| `x instanceof Error` | classes | `e instanceof Error` |
| `"token" in x` | which member of an object union has a key | `"token" in r` |
| `x.kind === "circle"` | discriminated unions (below) | `shape.kind` |
| truthiness `if (x)` | removes `null`/`undefined`... **and** `0`, `""`, `false` | careful! |

> **Common mistake:** `if (!count)` to mean "count is missing". It is also true for `0`. Write `count === undefined` when zero is a real value.

{{exercise:s03-narrowing-guards-narrow}}

## Concept 2: discriminated unions and exhaustiveness

When every member of a union has a **tag** property with a different literal value, checking the tag narrows the whole object. This is the best pattern for API results, because a response is either a success *or* an error, never half of each.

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

> **Analogy:** The tag is the **colour of the folder**: green folders contain receipts, red folders contain complaint letters. Check the colour, then you know what is inside.

**Exhaustiveness with `never`.** If a `switch` handles every tag, nothing is left, and the leftover type is `never`. Passing the leftover to a function that takes `never` makes the compiler fail the moment someone adds a new tag and forgets to handle it. Recall the lesson on special types: `never` means "cannot happen". The compiler's message names the missing case: `Argument of type '{ kind: "tri"; b: number; }' is not assignable to parameter of type 'never'`. Great clue!

{{exercise:s03-narrowing-guards-variants}}

{{check:s03-narrowing-guards-quiz:q4}}

## Concept 3: type guards and `unknown` versus `any` in practice

When the built-in checks are not enough, write your own **type guard**: a function whose return type is a **type predicate** (`x is User`). If it returns `true`, the compiler treats the argument as a `User` afterwards.

```ts
function isUser(x: unknown): x is User { /* real checks here */ }
if (isUser(body)) body.email   // allowed
```

```diagram
   unknown  -->  isUser(x) ?  --true-->  User     (compiler trusts your function)
                          \--false-->  still unknown
```

> **Analogy:** A type guard is a **security desk**: the person who checks ID at the door. The building trusts the guard, so a guard who waves everyone in makes the whole building unsafe.

That trust is the catch: the compiler **believes** the predicate, even if the body of the function is wrong. So a guard must really check every field, and deserves its own tests.

**`unknown` vs `any` at the boundary.** Compare two ways to read a response body:

| | `any` | `unknown` + guard |
|---|---|---|
| Compiles with no checks | yes | no: forces you to check |
| Typo `body.todso` | compiles | compile error |
| Server changes shape | wrong value deep inside | clear error at the boundary |

In `catch (e)` blocks, `e` is `unknown` in strict mode (it could be anything, even a thrown string), so use `e instanceof Error` before reading `.message`.

{{exercise:s03-narrowing-guards-guard}}

## Debug mission: three kinds of surprise

Two compiler errors and one bug the compiler cannot see. Compiler errors are friendly; the invisible one needs your brain and the failing test.

{{exercise:s03-narrowing-guards-debug}}

> **Root causes:** (1) `r.token` is read from a union where only one member has it, so use `"token" in r`; (2) `!n` is true for `0`; (3) `catch (e)` hands you `unknown`, so narrow with `instanceof Error`.

## Boss challenge: parse an API response you cannot trust

Receive `unknown`, validate it with a guard, return a discriminated result that tells the truth. Think about what happens for `null`, a missing list, and one broken item among good ones.

{{exercise:s03-narrowing-guards-boss}}

## Check yourself

> **Interview connection:** "How do you handle an API response whose shape you do not control?" A good answer: type it as `unknown` (not `any`), validate with a type guard or a schema library, return or throw a clear error at the boundary, and from then on use the precise type. "What is a discriminated union?" A union of object types sharing a literal-typed tag property, so checking the tag narrows the rest.

## What you just unlocked

Narrowing with `typeof`, `in`, `instanceof`, equality and tags; exhaustive checks with `never`; your own type guards; and a safe way to read data from outside. Next: **generics**, the reusable moulds.
