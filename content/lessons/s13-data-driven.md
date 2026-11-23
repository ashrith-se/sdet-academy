> **Mission:** By the end you can run one test over a table of rows, keep rows from sharing data, group tests with tags, and choose rows that catch real bugs.

**Time:** about 18 minutes. **Needs:** `s13-test-data-basics` and `s05-equivalence-boundaries`.

## Code you will see

| You see | It means |
|---|---|
| `const cases = [ {...}, {...} ]` | a list of rows. Each row is an object. |
| `for (const row of cases) { ... }` | do the lines inside once for each row |
| `{ ...template, email }` | a copy of `template` with a new `email` |
| `res.status === 201` | true when the web answer has status 201 (created) |
| `'accepted' \| 'rejected'` (TypeScript) | the value must be one of these two words |

## Hook

Priya must test the signup form with 15 different inputs. She writes 15 tests. Each is a copy of the last with one value changed. Next month the form changes. She edits 15 tests.

There is a better way: write the test once and give it 15 rows of data.

## Concept 1: data-driven tests and dynamic generation

A **data-driven test** runs the same steps for many rows of data. Each row has the input and the expected result.

```ts
const cases = [
  { title: 'good data',      name: 'Ada', email: 'ada@example.test', terms: true,  expected: 'accepted' },
  { title: 'terms not ticked', name: 'Ada', email: 'ada@example.test', terms: false, expected: 'rejected' },
];
```

**Dynamic test generation** means a loop makes one test per row when the file loads:

```ts
for (const row of cases) {
  test(`signup: ${row.title}`, async ({ request }) => {
    const res = await request.post('/api/signup', { data: { name: row.name, email: row.email, terms: row.terms } });
    expect(res.status() === 201 ? 'accepted' : 'rejected').toBe(row.expected);
  });
}
```

Each row becomes its own test with its own name in the report. If one row fails, you see which one. The exercises here run the same loop with Node's test tool against the real practice shop. The idea is the same.

> **Analogy:** a pasta machine. One machine, many shapes. You change the plate, not the machine.

In plain English: one test, many rows. Adding a case means adding a row.

Predict what the shop does for each row of a table.

{{exercise:s13-data-driven-quick}}

{{check:s13-data-driven-quiz:q1}}

## Concept 2: isolation, repeatability and parallel-safe data

A test is **repeatable** when it gives the same result every time you run it. It is **isolated** when other tests cannot change its result. Rows in a table must not share things.

The most common bug is sharing one object between rows. Look at this loop:

```ts
const template = { name: 'Ada', email: '' };
for (const email of emails) {
  template.email = email;
  rows.push(template);      // BUG: the SAME object every time
}
```

All rows point at one object. The last email wins, and every row has it. The fix is to push a **copy**: `rows.push({ ...template, email })`.

Other rules for parallel runs (tests running at the same time):
- Give each row its own unique values when the app needs them (see the last lesson).
- Do not make one row depend on another row.
- Clean up what a row created, or use data that does not matter afterwards.

In plain English: every row gets its own copy and its own data.

## Debug mission

All rows show the same email. Find why, and fix it.

{{exercise:s13-data-driven-debug}}

The cause: one shared object was pushed three times. A spread `{ ...template, email }` makes a new object each time.

{{check:s13-data-driven-quiz:q2}}

## Concept 3: categorising tests

**Test categorisation** means putting labels on tests so you can run a group. Common groups:

| Label | Meaning |
|---|---|
| `@smoke` | a few quick checks that must always work |
| `@regression` | the big set that guards old features |
| `@slow` | tests that take long, run less often |

In Playwright you can write `test('login works', { tag: '@smoke' }, async ({ page }) => { ... })`. Then `npx playwright test --grep @smoke` runs only those tests. The option `--grep-invert` (or `-G`) runs the others.

You can also make folders or files per feature. Labels are more flexible, because one test can have several.

In plain English: tags let you run the right tests at the right time.

{{check:s13-data-driven-quiz:q3}}

## Concept 4: choosing rows (negative, boundary, partitions, pairs)

More rows are not better rows. Pick rows that find bugs.

- **Negative test**: wrong input, and the app must refuse it politely. Example: an empty name.
- **Equivalence partitioning**: group inputs that should behave the same, and test one of each group. For the email, the groups are "valid" and "invalid".
- **Boundary**: the edge of a group. For an email, the shortest valid one is `a@b.co`.
- **Pairwise**: when many fields have several values, test every PAIR of values at least once. It needs far fewer rows than all combinations. (Example: 3 fields with 3 values each have 27 combinations. Pairwise needs about 9.)

A good rejected row breaks **only one rule**. Then a failing row tells you which rule is broken. A row with everything wrong tells you little.

```diagram
  signup rules:  name must exist | email must look right | terms ticked
  row 1  good data                     -> accepted
  row 2  empty name only               -> rejected (name)
  row 3  bad email only                -> rejected (email)
  row 4  terms off only                -> rejected (terms)
  row 5  shortest valid email a@b.co   -> accepted  (boundary)
```

In plain English: one row per rule, and one row per edge.

{{check:s13-data-driven-quiz:q4}}

## Mini boss

Design a table for the signup form. The hidden test runs your rows against the real shop and against a broken shop that accepts everything.

{{exercise:s13-data-driven-boss}}

## Check yourself

{{check:s13-data-driven-quiz:q5}}

> **Interview connection:** "How do you test a form with many inputs?" A good answer: a data-driven table. One row per rule, one row per edge, and negative cases that break one thing at a time. Add pairwise for many options. Say that rows are isolated and use unique data, so the tests can run in parallel.

## What you just unlocked

You can write one test and drive it with a smart table of rows. Next: environments and secrets, so the same tests run safely in different places.
