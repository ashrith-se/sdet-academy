> **Mission:** By the end you can label tests with tags, run only some of them, and skip or slow-mark a test in an honest way.

**Time:** about 20 minutes. **Needs:** `s10-structure-hooks`.

## Hook

Your suite has 200 tests and takes 15 minutes. Before each release you only need the 10 most important ones, and you need them in one minute. How do you ask for "only those 10"?

You label them. Today you learn how.

## Code you will see

| You see | It means |
|---|---|
| `test('title', { tag: '@smoke' }, async ...)` | a test with one label |
| `npx playwright test --grep "@smoke"` | a terminal command that runs only tests that match the text |
| `test.skip(condition, 'reason')` | skip this test when the condition is true |
| `testInfo` | a second value the test receives. It describes the test that is running |

## Concept 1: tags and grep

A **tag** is a short label on a test. It starts with `@`. Here two tests carry labels:

```js
test('shows a welcome message', { tag: '@smoke' }, async ({ page }) => { /* ... */ });
test('shows an error', { tag: ['@regression', '@slow'] }, async ({ page }) => { /* ... */ });
```

A test can have one tag or a list of tags. You can also write the tag in the title, like `'shows a welcome message @smoke'`. Both ways work.

Now you can choose tests when you run them. This command runs only tests that match `@smoke`:

```diagram
 npx playwright test --grep "@smoke"
   -> runs   : shows a welcome message
   -> leaves : shows an error
 npx playwright test --grep-invert "@slow"
   -> runs everything EXCEPT tests that match @slow
```

`--grep` takes text that Playwright matches against a long name. The name has the project, the file, the group, the test title and the tags. The text is a regular expression. A plain word like `smoke` matches any name that contains it. The `@` keeps your search exact.

> **Analogy:** sticky notes on boxes. You ask a friend: "bring me every box with a red note".

In plain English: a tag is a label, and `--grep` runs only the tests that carry it.

{{check:s10-tags-annotations-quiz:q1}}

{{exercise:s10-tags-annotations-add-tag}}

{{exercise:s10-tags-annotations-grep}}

## Concept 2: annotations say what a test is

An **annotation** is a note that Playwright keeps with a test and shows in the report. The common ones change what the test does:

| Call | What happens |
|---|---|
| `test.skip()` | the test does not run. The report says "skipped" |
| `test.fixme()` | the test does not run. It means "known broken, must be fixed" |
| `test.slow()` | the test gets three times the normal time limit |
| `test.skip(browserName !== 'chromium', 'reason')` | skipped only when the condition is true |

Here is a real example of a **conditional test**:

```js
test('report loads', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only checked in Chromium');
  // ... the rest runs in Chromium only
});
```

You can also add your own note, such as a ticket number:

```js
test('cart total', { annotation: { type: 'issue', description: 'SHOP-12' } }, async ({ page }) => { /* ... */ });
```

In plain English: an annotation tells Playwright, and your team, something special about one test.

{{check:s10-tags-annotations-quiz:q2}}

## Concept 3: use skip and only with care

A skipped test checks nothing. If nobody looks at it again, a real bug can reach your users. A green report with skipped tests feels safe, but it is not.

Follow these rules:

- Always write a reason, and name a ticket or a person.
- Use `fixme` for "broken, must fix", and `skip` for "does not apply here".
- Look at the skipped count in each report. If it grows, ask why.
- Never leave `test.only` in the code. It runs only that test, and it silently drops all others. Playwright can fail the run if one is left behind. The option is `forbidOnly` in the config file.

> **Common mistake:** adding `test.skip` to get a green build. You only hide the problem. Your debug mission shows how.

In plain English: skip with a reason and a plan, never to hide a problem.

{{check:s10-tags-annotations-quiz:q3}}

## Debug mission

The login file looks green. But a broken copy of the app slips through. Find out why.

{{exercise:s10-tags-annotations-skip-debug}}

The cause: a skipped test cannot catch a bug. The skipped test also had a wrong expected text, so nobody noticed the test was bad.

## Mini boss

Label the slow report test and give it more time.

{{exercise:s10-tags-annotations-boss}}

## Check yourself

{{check:s10-tags-annotations-quiz:q4}}

> **Interview connection:** "How do you run only the important tests on every commit?" A good answer uses tags such as `@smoke` and `--grep`. It also says that tags are only labels, so someone must choose them with care. Add that a skipped test needs a reason and an owner.

## What you just unlocked

You can label tests, pick them by label, and skip or slow-mark them honestly. Next you learn how the config file and projects decide where and how tests run.
