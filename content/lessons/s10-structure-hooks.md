> **Mission:** By the end you can group tests with `describe`, share setup with hooks, and make many tests from one list of data.

**Time:** about 20 minutes. **Needs:** the login lesson (`locators-login`).

## Hook

Your team has a login file with six tests. Every test starts with the same two lines. Then someone changes the page address. You must fix six places. You miss one, and one test fails for a silly reason.

Today you learn how to write the shared part once.

## Code you will see

| You see | It means |
|---|---|
| `test.describe('name', () => { ... })` | a group of tests with one name |
| `test.beforeEach(async ({ page }) => { ... })` | code that runs before every test in the group |
| `for (const row of rows) { ... }` | do the same thing once for each item in a list |
| `` `text ${value}` `` | text with a value put inside it |

## Concept 1: describe groups tests

Here is a small file. Two tests live in a group called `login page`.

```js
test.describe('login page', () => {
  test('shows a welcome message', async ({ page }) => { /* ... */ });
  test('shows an error for a wrong password', async ({ page }) => { /* ... */ });
});
```

When you run it, the report shows the group name before each test name:

```diagram
 login page > shows a welcome message
 login page > shows an error for a wrong password
```

A **group** (Playwright calls it `describe`) is a name and a box. The tests inside share the name. They can also share hooks, which you meet next.

> **Analogy:** a folder on your computer. The files inside belong together, and the folder name tells you what they are about.

In plain English: `describe` puts related tests in one named box.

{{check:s10-structure-hooks-quiz:q1}}

## Concept 2: hooks run code at set moments

A **hook** is a function that Playwright runs for you at a fixed moment. There are four:

| Hook | Runs | Good for |
|---|---|---|
| `beforeEach` | before every test | open a page, sign in |
| `afterEach` | after every test | clean up what the test made |
| `beforeAll` | once, before the first test of the group | one slow job that tests only read |
| `afterAll` | once, after the last test of the group | undo the `beforeAll` job |

Here is the order for a group with two tests:

```diagram
 beforeAll
   beforeEach -> test 1 -> afterEach
   beforeEach -> test 2 -> afterEach
 afterAll
```

Each hook works for the group it sits in. A hook in the file but outside any `describe` works for every test in the file.

> **Common mistake:** using `page` in `beforeAll`. A page belongs to one test. Playwright stops with an error: the "context" and "page" fixtures are not supported in "beforeAll". Open pages in `beforeEach` instead.

> **Common mistake:** keeping data in `beforeAll` that a test then changes. The next test sees the changed data. Tests that change data should start fresh with `beforeEach`.

In plain English: `beforeEach` is "do this first, every time". `beforeAll` is "do this one time".

{{check:s10-structure-hooks-quiz:q2}}

{{exercise:s10-structure-hooks-before-each}}

{{check:s10-structure-hooks-quiz:q3}}

## Concept 3: one list of data, many tests

Look at these two tests. Only the password and the message are different.

You can write the data once as a list. Then a loop makes one test for each row:

```js
const logins = [
  { name: 'a correct password', password: 'Password123!' },
  { name: 'a wrong password', password: 'nope' },
];

for (const login of logins) {
  test(`login with ${login.name}`, async ({ page }) => { /* use login.password */ });
}
```

This is a **parameterised test**: one test body, many rows of data. The report shows:

```diagram
 login with a correct password
 login with a wrong password
```

Each test needs its own title. Playwright stops with `duplicate test title` when two tests in one file have the same title. Put a value from the row in the title.

> **Analogy:** a form letter. The letter is the same. Only the name on top changes.

In plain English: write the test once, list the data, and let a loop make the tests.

{{check:s10-structure-hooks-quiz:q4}}

## Debug mission

Playwright will not start this file. Read the error. The message names the problem very clearly.

{{exercise:s10-structure-hooks-title-debug}}

The cause: both tests had the title `login check`. A good title says what is different about the row.

## Mini boss

Three shop tests add products to a cart. Each one needs a fresh signed-in start. Write the hook once.

{{exercise:s10-structure-hooks-boss}}

## Check yourself

{{check:s10-structure-hooks-quiz:q5}}

The full quiz after this lesson has five questions.

> **Interview connection:** "How do you avoid repeating setup in your tests?" A good answer names `beforeEach` for per-test setup. It says `beforeAll` is for one-time work that tests only read. It also warns that tests must not depend on data left by other tests.

## What you just unlocked

You can group tests, share setup, and make many tests from one data list. Next you learn to label tests with tags and to skip tests honestly.
