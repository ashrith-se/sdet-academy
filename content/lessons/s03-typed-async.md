> **Mission:** By the end you can type asynchronous code (Promises, `async`/`await`, `Promise.all`), model API responses as types, and write a small client that fails loudly when the server answers something unexpected.

**Hook:** A test adds three products to the cart with `ids.forEach(async id => ...)` and then checks the count. It passes on your machine and fails in CI, one time in five. The compiler said nothing, because nothing was *type* wrong: the code simply did not wait. Async bugs are timing bugs; types help you spot the ones that are also *kind* bugs (forgetting `await` turns a number into a `Promise<number>`).

## Concept 1: Promises and `async` functions are claim tickets

A **Promise** is a value that will arrive later. TypeScript tracks what will arrive with a type parameter: `Promise<number>` is "a claim ticket for a number". An `async` function **always** returns a Promise, even if the body returns a plain value. `await` hands in the ticket and gets the value back.

```diagram
   async function getPrice(id): Promise<number>
                                   |
        getPrice(2)          -> ticket   (Promise<number>)
        await getPrice(2)    -> 5        (number)

   Promise.all([ticketA: Promise<number>, ticketB: Promise<string>])
        await -> [number, string]    one tuple, same order
```

> **Analogy:** A Promise is a **cloakroom ticket**. The type says what is in your coat: `Promise<Coat>`. Waving the ticket around is not wearing the coat: you must hand it in (`await`).

Handy facts:
- `Promise<void>` is a ticket for "it finished" (no value), like `sleep(ms)`.
- `Awaited<Promise<number>>` is `number`: the type you get after awaiting.
- `await` only works inside `async` functions (or top-level in modules).
- Errors: `try { await ... } catch (e) { ... }` where `e` is `unknown`.
- `Promise.all` runs in parallel and keeps types by position; one rejection rejects the whole thing.

> **Common mistake:** `ids.forEach(async (id) => { await work(id); })`. `forEach` ignores the returned promises, so the line after it runs too early. Use `await Promise.all(ids.map(work))` for parallel work or a `for...of` loop for sequential work.

{{exercise:s03-typed-async-promises}}

{{check:s03-typed-async-quiz:q2}}

## Concept 2: API models and the unknown boundary

An **API model** is the type of what a server sends: for the practice shop, `GET /api/products` answers `{ items: Product[]; total: number; page: number; pageSize: number }` where a `Product` has `id`, `name`, `category`, `price` and `stock`. Writing the model down once gives you autocomplete and typo protection in every test.

But types are erased, so the model does not prove what the server really sent. `response.json()` returns `any` in TypeScript's library, which silences the compiler downstream. The safe boundary pattern:

```diagram
   fetch ---> Response ---> await res.json()  : unknown
                                  |
                      isProductPage(data) ?  (type guard, checks every field)
                        |yes                |no
                  ProductPage (typed)     throw Error("unexpected response shape")
```

> **Analogy:** The guard is a **customs desk** at the border between "the network" and "your typed code". Everything inside the country is trusted because everything coming in was inspected.

Rules of thumb for an SDET client:
1. Check `res.ok` first and throw `HTTP <status>` with a useful message.
2. Parse into `unknown`, validate with a guard, then use the precise type.
3. Keep the base URL and token in one place (a class with private fields), and make "not logged in" an explicit error.
4. Never put `any` or `as` between the network and your assertions: a wrong shape should fail at the border, not three assertions later.

{{exercise:s03-typed-async-models}}

## Debug mission: the cart that filled up too late

One compiler error (a missing `await`) and two bugs the compiler cannot see (a `forEach` that does not wait, and a header that is missing `Bearer`). These run against the real practice app.

{{exercise:s03-typed-async-debug}}

> **Root causes:** `res.json()` is a promise; `forEach` does not wait for async callbacks; and the server's contract is `Authorization: Bearer <token>`. The first is a *kind* bug the compiler caught; the others are *timing* and *protocol* bugs that only a real run (and a good assertion) can catch. The mutant `cart-count-wrong` is also planted by the academy to make sure your check notices a wrong count.

## Boss challenge: a typed API client

Build the typed client class for the practice shop. The hidden tests exercise the real API, and the academy also runs them against deliberately broken versions of the shop (wrong password accepted, search ignored, wrong cart count): your client and its assertions must notice.

{{exercise:s03-typed-async-boss}}

## Check yourself

> **Interview connection:** "How do you type API responses in a test framework?" A good answer: interfaces for the models, `unknown` at the boundary, guards (or a schema library) to validate, and a generic helper such as `getJson<T>(url, guard)` to avoid repetition; mention `Promise<T>`, `Awaited<T>` and that `response.json()` returns `any`. "What is wrong with `forEach(async ...)`?" It does not wait for the callbacks.

## What you just unlocked

Typed promises, parallel work with `Promise.all`, typed API models with validation, and a reusable client. Next: **turn real JavaScript into strict TypeScript** and explain your type choices.
