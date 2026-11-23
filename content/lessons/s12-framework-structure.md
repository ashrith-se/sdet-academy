> **Mission:** By the end you can plan the folders of a test framework, build helpers for logging, checks and web calls, and wire them into one test context.

**Time:** about 18 minutes. **Needs:** `s12-components-composition`.

## Code you will see

| You see | It means |
|---|---|
| `export function f()` | a function other files can import |
| `throw new Error('text')` | stops the code and shows `text` |
| `fetch(url)` | calls a web address and waits for the answer |
| `` `text ${value}` `` | a text with a value inside it |
| `env.BASE_URL ?? 'x'` | use `BASE_URL` if it is set, else `'x'` |

## Hook

Lena joins a team on Monday. She opens the test project. There are 80 files in one folder. She cannot find the login page object. She cannot tell which helper is safe to change.

A good framework has a plan. This lesson shows the parts and where each goes.

## Concept 1: the folders, and the parts that live in them

A **folder structure** is the map of where each kind of file lives.

```diagram
  my-framework/
    pages/       page objects and components   LoginPage.ts, NavBar.ts
    tests/       the tests themselves          login.spec.ts
    fixtures/    ready-made tools for tests    fixtures.ts
    utils/       small shared helpers          logger.ts, assertions.ts
    api/         API service classes           ShopApi.ts
    data/        test data and factories       users.json, makeUser.ts
    config/      settings per environment      env.ts
    README.md    how to start (onboarding)
```

> **Analogy:** a kitchen. Knives in one drawer, plates in one cupboard. You find things without asking.

A **fixture** is a ready-made tool that the test runner hands to a test. Examples are a logged-in page or an API helper. **Dependency management** means each part receives what it needs from outside. It does not build its own copy. The next concepts show this.

This course runs your code in one file at a time, so we cannot build all folders at once here. Each exercise practises one part. The next lesson adds standards and the full picture.

In plain English: one folder per kind of file, so everybody finds things fast.

{{check:s12-framework-structure-quiz:q1}}

## Concept 2: utilities, logging and clear errors

A **utility** is a small helper used in many places, such as a logger or a date formatter.

**Logging** means writing short notes while tests run. Good logs say what happened, in order:

```
[shop-tests] login as user@example.test
[shop-tests] add product 5 x 2
```

Two rules for logs. Write the **step**, not the secret. Never write passwords, keys or tokens.

**Error handling** means failing with a message that helps. Compare these two:

- `Error: false` tells nothing.
- `cart items: expected 2 but got 3` says what, and which numbers.

In plain English: log the steps, hide the secrets, and make errors say what went wrong.

{{check:s12-framework-structure-quiz:q2}}

## Concept 3: API service classes

An **API service class** wraps web calls (an API is how programs talk to each other). The practice shop has `GET /api/products?q=mug`. A `ShopApi` class hides the address:

```ts
const api = new ShopApi(baseUrl);
const mugs = await api.products('mug');   // not: fetch('http://.../api/products?q=mug')
```

Why? If the address changes, you fix one class. Tests stay short. UI tests can also use the API to set things up quickly, for example to add data before the browser starts.

In plain English: a page object for the API.

{{exercise:s12-framework-structure-quick}}

{{check:s12-framework-structure-quiz:q3}}

## Concept 4: custom assertions

A **custom assertion** is a helper you write for a check you repeat. It reads well and gives a clear message.

```ts
export function assertCount(actual: number, expected: number, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${expected} but got ${actual}`);
  }
}
```

Look at `throw`. A check must **stop** the test when it is wrong. A function that only returns a message, or only prints one, never fails.

> **Common mistake:** `console.log` or `return` of an error text. The test stays green and the bug stays hidden.

In plain English: a custom assertion throws when something is wrong, and says what.

## Debug mission

A custom assertion never fails. Make it throw.

{{exercise:s12-framework-structure-debug}}

## Mini boss

Wire a **test context**: a logger and a `ShopApi`, built from the outside with a base URL. This is dependency management in a small form. Fixtures in Playwright do the same job for every test.

{{exercise:s12-framework-structure-boss}}

## Check yourself

{{check:s12-framework-structure-quiz:q4}}

> **Interview connection:** "How do you structure a test framework?" A good answer names the folders (pages, tests, fixtures, utils, api, data, config). It says each part has one job. It says tools reach the tests through fixtures, not through global variables. It adds logs without secrets and errors that explain themselves.

## What you just unlocked

You can plan folders and build the small tools around the tests. Next lesson: naming rules, lint and format tools, config and secrets, and documentation.
