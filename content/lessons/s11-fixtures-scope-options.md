> **Mission:** By the end you can choose the scope of a fixture and make one fixture use another. You can set fixture options. You can write typed fixtures in TypeScript.

**Time:** about 20 minutes. **Needs:** `s11-fixtures-basics`.

## Hook

Your team has a fixture that reads the product list from the app. It runs for every test. That is 200 calls for the same list. Another fixture should be built once. When someone tries it, Playwright stops with an error. Why?

## Code you will see

| You see | It means |
|---|---|
| `[async ({}, use) => { ... }, { scope: 'worker' }]` | a fixture built once per worker |
| `userEmail: ['user@example.test', { option: true }]` | a fixture that is a setting. A group can change it |
| `test.use({ userEmail: '...' })` | change an option for a group of tests |
| `base.extend<A, B>({ ... })` | TypeScript only: A lists test fixtures, B lists worker fixtures |

## Concept 1: scope says how long a fixture lives

A fixture has a **scope**. It is either `test` or `worker`.

```diagram
 test scope (the default)        worker scope
 ---------------------------     ---------------------------
 test 1: build -> use -> clean   build once
 test 2: build -> use -> clean     test 1 -> test 2 -> test 3
 test 3: build -> use -> clean   clean once, at the end
```

- A **test-scoped** fixture is built for every test. Each test gets its own copy. This is safe and clean.
- A **worker-scoped** fixture is built once for all the tests of one worker. It is faster, but all those tests share it.

You write a worker fixture as an array with a second item:

```js
workerLabel: [async ({}, use) => { await use('label-1'); }, { scope: 'worker' }],
```

A worker fixture lives longer than one test. So it may not use a test fixture such as `page` or `request`. Playwright stops with an error like `worker fixture "x" cannot depend on a test fixture "request"`.

> **Analogy:** a school. A pencil case is yours for the day (test scope). The library is built once for the whole school (worker scope). The library cannot depend on your own pencil case.

In plain English: test scope is one copy for each test. Worker scope is one shared copy.

{{check:s11-fixtures-scope-options-quiz:q1}}

## Debug mission

A worker fixture asks for `request`. Playwright refuses to start. Fix the scope.

{{exercise:s11-fixtures-scope-options-scope-debug}}

The cause: a worker fixture cannot use a test fixture. The simplest fix is to make it a normal test fixture. Use worker scope only for things that do not need a page or a request.

## Concept 2: fixtures can use other fixtures

A fixture can ask for other fixtures, like a test does. Playwright builds them in the right order.

```js
const test = base.extend({
  token: async ({ request }, use) => {            // 1st: needs request
    // sign in, then...
    await use(token);
  },
  authHeaders: async ({ token }, use) => {        // 2nd: needs token
    await use({ Authorization: 'Bearer ' + token });
  },
});
```

```diagram
 request --> token --> authHeaders --> your test
```

The test asks only for `authHeaders`. Playwright builds `request`, then `token`, then `authHeaders`. At the end it cleans up in the reverse order.

A fixture with `{ auto: true }` is built for every test, even if the test does not ask for it. Use it rarely, for things like a log that every test needs.

> **Common mistake:** a fixture that signs in again by itself, when another fixture already did. You end up with two sessions.

In plain English: a fixture lists the fixtures it needs, and Playwright builds them first.

{{check:s11-fixtures-scope-options-quiz:q2}}

## Concept 3: options make a fixture configurable

An **option** is a fixture that holds a setting. A group of tests can change it. You make one with `{ option: true }` and change it with `test.use`:

```js
const test = base.extend({
  userEmail: ['user@example.test', { option: true }],
});

test.describe('an admin', () => {
  test.use({ userEmail: 'admin@example.test' });
  // tests here see the admin email
});
```

The value in the array is the default. Tests outside this `describe` still see the default. Options are also how the config file sets values per project, with the `use` block.

In plain English: an option is a fixture with a default that a group can change.

{{check:s11-fixtures-scope-options-quiz:q3}}

{{exercise:s11-fixtures-scope-options-test-use}}

## Concept 4: fixtures in TypeScript and in JavaScript

JavaScript does not need type information. TypeScript does. You tell TypeScript what fixtures exist:

```ts
// JavaScript
const test = base.extend({ session: async ({ request }, use) => { /* ... */ } });

// TypeScript: list the fixture names and their types
const test = base.extend<{ session: string }>({ session: async ({ request }, use) => { /* ... */ } });

// TypeScript, with worker fixtures: test fixtures first, worker fixtures second
const test = base.extend<{}, { workerLabel: string }>({ /* ... */ });
```

TypeScript then checks that your tests ask for fixtures that exist, and that the value you give to `use` has the right type. A typo like `{ sesion }` becomes an error before you run anything. In JavaScript the same typo fails only when the test runs.

In plain English: the types in TypeScript are labels that catch fixture mistakes early.

{{check:s11-fixtures-scope-options-quiz:q4}}

## Mini boss

Make a fixture run once per worker. TypeScript learners also move its type.

{{exercise:s11-fixtures-scope-options-worker-boss}}

## Check yourself

Finish the quiz that comes with this lesson.

> **Interview connection:** "What is worker scope and when would you use it?" A good answer says: it builds a fixture once per worker, so it is faster. Then say that the tests share it, so it must be read-only or safe to share. It cannot depend on test fixtures such as `page`.

## What you just unlocked

You can choose scope, chain fixtures, set options and type them. Next you build useful fixtures: a signed-in user, API helpers and test data.
