> **Mission:** By the end you can choose between fixed and generated test data, make data that never collides, and build test users with a factory.

**Time:** about 16 minutes. **Needs:** `s02-objects-modern`.

## Code you will see

| You see | It means |
|---|---|
| `{ name: 'Ada', plan: 'free' }` | an object: labelled values |
| `{ ...base, ...overrides }` | copy `base`, then replace fields with `overrides` |
| `let counter = 0; counter += 1;` | a number that grows by one each time |
| `` `user-${counter}@example.test` `` | a text with a value inside |
| `Date.now()` | the time now, in milliseconds |

## Hook

Two tests sign up with `test@example.test`. Alone, each test passes. Together, the second one fails with "email already used". Nobody changed any code. The data was shared.

Test data is the input of your tests. If it is careless, the tests become flaky. Flaky means they pass and fail at random.

## Concept 1: static and generated data, and privacy

**Static data** is fixed and written down: `user@example.test` and `Password123!`. It is easy to read and always the same. It is good for a known user that exists in every environment.

**Generated data** is built when the test runs: `ada-17@example.test`. It is different every time. It is good when each test needs its own new thing, such as a new account.

| | Static | Generated |
|---|---|---|
| Easy to read | yes | a little harder |
| Safe for parallel tests | no, tests share it | yes, each test has its own |
| Good for | known users, products | new sign-ups, new orders |

**Synthetic data** means made-up data. Use it always. Never copy real names, emails or phone numbers into tests. That would put private information in your code and logs. We use the domain `@example.test`. It is reserved for tests, so it never reaches a real person.

In plain English: fixed data is easy to read. Generated data avoids sharing. Both must be made up.

{{check:s13-test-data-basics-quiz:q1}}

## Concept 2: unique data and collisions

A **collision** happens when two tests use the same value that must be unique, such as an email. One of them fails.

The fix is data that is unique each time. A counter is a simple way:

```ts
let counter = 0;
function uniqueEmail(prefix: string) {
  counter += 1;
  return `${prefix}-${counter}@example.test`;   // ada-1@example.test, ada-2@example.test
}
```

> **Common mistake:** using only the time. `Date.now()` has a resolution of one millisecond. A loop can create two users in the same millisecond. They get the same value. Add a counter, or a random part.

In plain English: if a value must be unique, build the uniqueness into it.

{{exercise:s13-test-data-basics-quick}}

## Debug mission

A test user factory used only `Date.now()`. Fifty users made in a row share emails. Fix it.

{{exercise:s13-test-data-basics-debug}}

The cause: two calls inside one millisecond got the same number. A counter changes on every call.

## Concept 3: setup, cleanup and isolation

**Setup** puts data in place before a test. **Cleanup** removes it after. **Isolation** means one test cannot change the result of another.

```diagram
  test A:  setup -> run -> cleanup
  test B:                   setup -> run -> cleanup     (A leaves nothing behind)
```

Three habits give isolation:
1. Each test creates the data it needs. It does not rely on another test having run.
2. Each test cleans up in a `finally` block, or uses a database transaction (you will see this in the SQL lessons).
3. Tests work with their own generated data, so parallel tests do not touch each other.

The practice shop has `POST /__reset`, which clears orders and carts. Tests can call it before they start, so each run begins from a known state.

In plain English: start clean, use your own data, leave nothing behind.

{{check:s13-test-data-basics-quiz:q2}}

## Concept 4: data factories and builders

A **factory** is a function that builds a ready test object. A test then names only what it cares about.

```ts
makeUser()                       // a normal user
makeUser({ plan: 'pro' })        // the same, with the plan changed
```

The changed fields are the **overrides**. In code, `{ ...base, ...overrides }` does the work. The later object wins, so overrides replace the defaults.

A **builder** is a similar idea in steps: `new UserBuilder().withPlan('pro').withoutTerms().build()`. For test data, a factory with overrides is usually enough and simpler.

Why bother? Look at the test: `makeUser({ email: 'not-an-email' })` shows exactly the one thing that is special.

In plain English: normal data by default, and change only the field you test.

{{check:s13-test-data-basics-quiz:q3}}

## Mini boss

Finish the factory. A real run then signs up users on the practice shop.

{{exercise:s13-test-data-basics-boss}}

## Concept 5: data from files (JSON, CSV, spreadsheets)

Sometimes data lives in a file:

- **JSON**: `[{ "name": "Ada", "plan": "free" }]`. Easy to read in code. Good for lists of objects.
- **CSV** (comma-separated values): one row per line, `Ada,free`. Easy to edit in a spreadsheet.
- **Spreadsheet** (such as Excel): friendly for non-programmers. You convert it to CSV or JSON before the test reads it.

A test reads the file, turns each row into an object, and runs once per row. The next lesson shows that idea. Keep these files small and made up, and keep them in the `data/` folder.

**Honest note:** the academy does not read your files from disk in exercises. The exercises use code tables, which have the same shape as a parsed JSON file.

In plain English: files are a way to store many test rows outside the code.

## Check yourself

{{check:s13-test-data-basics-quiz:q4}}

> **Interview connection:** "How do you manage test data?" A good answer: each test creates its own unique, synthetic data with factories, cleans up after itself, and never uses real personal data. Mention collisions, and name how you avoid them.

## What you just unlocked

You can make unique, safe test data and build it with a factory. Next you run one test over many rows of data.
