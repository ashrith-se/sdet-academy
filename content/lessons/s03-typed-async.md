> **Mission:** By the end you can type async code (Promises, `async`/`await`, `Promise.all`). You can write API response types. You can write a small client that fails loudly on a surprise.

**Hook:** A test adds three products to the cart with `ids.forEach(async id => ...)` and then checks the count. It passes on your machine and fails in CI, one time in five. The compiler said nothing, because no *type* was wrong. The code simply did not wait.

Async bugs are timing bugs. Types can find the ones that are also *type* bugs. For example, forgetting `await` turns a number into a `Promise<number>`.

## Concept 1: Promises and `async` functions are claim tickets

A **Promise** is a value that will arrive later. TypeScript uses a type parameter to say what will arrive. `Promise<number>` means "a claim ticket for a number".

An `async` function **always** returns a Promise, even when its body returns a plain value. `await` hands in the ticket and gets the value back.

```diagram
   async function getPrice(id): Promise<number>
                                   |
        getPrice(2)          -> ticket   (Promise<number>)
        await getPrice(2)    -> 5        (number)

   Promise.all([ticketA: Promise<number>, ticketB: Promise<string>])
        await -> [number, string]    one tuple, same order
```

> **Analogy:** A Promise is a **cloakroom ticket**. The type says what is in your coat: `Promise<Coat>`. Holding the ticket is not the same as wearing the coat. You must hand it in (`await`).

Useful facts:
- `Promise<void>` is a ticket that only means "it finished". It holds no value. `sleep(ms)` is an example.
- `Awaited<Promise<number>>` is `number`. It is the type you get after `await`.
- `await` only works inside `async` functions (or top-level in modules).
- To handle errors, write `try { await ... } catch (e) { ... }`. Here `e` is `unknown`.
- `Promise.all` runs the promises at the same time. The result types keep their positions. If one promise rejects, the whole `Promise.all` rejects.

> **Common mistake:** `ids.forEach(async (id) => { await work(id); })`. `forEach` ignores the promises it gets back, so the next line runs too early. For work at the same time, use `await Promise.all(ids.map(work))`. For work one after another, use a `for...of` loop.

{{exercise:s03-typed-async-promises}}

{{check:s03-typed-async-quiz:q2}}

## Concept 2: API models and the unknown boundary

An **API model** is the type of what a server sends.

Example: in the practice shop, `GET /api/products` answers `{ items: Product[]; total: number; page: number; pageSize: number }`. A `Product` has `id`, `name`, `category`, `price` and `stock`.

Write the model once. Then every test gets autocomplete and typo protection.

But types are erased, so a model cannot prove what the server really sent. In TypeScript's own library, `response.json()` returns `any`. That turns off the compiler for everything after it.

The safe pattern checks the data at the border:

```diagram
   fetch ---> Response ---> await res.json()  : unknown
                                  |
                      isProductPage(data) ?  (type guard, checks every field)
                        |yes                |no
                  ProductPage (typed)     throw Error("unexpected response shape")
```

> **Analogy:** The guard is a **customs desk** at the border between "the network" and "your typed code". Everything inside the country can be trusted, because everything that came in was inspected.

Good habits for an SDET client:
1. Check `res.ok` first. If it is false, throw an error such as `HTTP <status>` with a useful message.
2. Parse the body as `unknown`. Check it with a guard. Then use the exact type.
3. Keep the base URL and the token in one place, such as a class with private fields. Make "not logged in" a clear error.
4. Never put `any` or `as` between the network and your assertions. A wrong shape should fail at the border, not three assertions later.

{{exercise:s03-typed-async-models}}

## Debug mission: the cart that filled up too late

There is one compiler error: a missing `await`. There are two bugs the compiler cannot see:
- A `forEach` that does not wait.
- A header that is missing `Bearer`.

These run against the real practice app.

{{exercise:s03-typed-async-debug}}

> **Root causes:**
> - `res.json()` is a promise.
> - `forEach` does not wait for async callbacks.
> - The server expects the header `Authorization: Bearer <token>`.
>
> The compiler caught the first one, because it is a *type* bug. The other two are a *timing* bug and a *protocol* bug. Only a real run and a good assertion can catch them.
>
> The academy also plants a broken version of the shop called `cart-count-wrong`. It makes sure your check notices a wrong count.

## Boss challenge: a typed API client

Build the typed client class for the practice shop. The hidden tests call the real API.

The academy also runs them against broken versions of the shop on purpose. In these versions a wrong password is accepted, search is ignored, or the cart count is wrong. Your client and its assertions must notice each one.

{{exercise:s03-typed-async-boss}}

## Check yourself

> **Interview connection:** "How do you type API responses in a test framework?"
> A good answer:
> - Use interfaces for the models.
> - Use `unknown` at the border.
> - Check the data with guards or a schema library.
> - Use a generic helper such as `getJson<T>(url, guard)` so you do not repeat code.
> - Mention `Promise<T>` and `Awaited<T>`. Say that `response.json()` returns `any`.
>
> "What is wrong with `forEach(async ...)`?" It does not wait for the callbacks.

## What you just unlocked

Typed promises, parallel work with `Promise.all`, typed API models with validation, and a reusable client. Next: **turn real JavaScript into strict TypeScript** and explain your type choices.
