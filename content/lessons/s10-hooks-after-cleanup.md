> **Mission:** By the end you can name the order of all four hooks. You can write an `afterEach` that cleans up. You can explain why cleanup must run even when a test fails.

**Time:** about 18 minutes. **Needs:** the lesson "Group tests and share setup: describe, hooks, data-driven tests".

## Hook

Your shop test places an order. The test fails halfway. The order stays in the shop. Tomorrow another test counts orders and finds one too many. It fails for a reason that has nothing to do with its own code.

This is a **leftover**: data that one test left behind. Cleanup hooks stop leftovers.

## Code you will see

| You see | It means |
|---|---|
| `test.afterEach(async ({ request }) => { ... })` | Code that runs after every test in the group. |
| `test.afterAll(async () => { ... })` | Code that runs one time, after the last test in the group. |
| `try { ... } finally { ... }` | The `finally` part runs always, with or without an error. |
| `test.fail()` | A note: "this test is a known bug and is expected to fail". |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: the order of the four hooks

Here is a file with four hooks and two tests. Each hook prints its own name.

```js
test.beforeAll(() => console.log('beforeAll'));
test.beforeEach(() => console.log('beforeEach'));
test.afterEach(() => console.log('afterEach'));
test.afterAll(() => console.log('afterAll'));
test('A', () => console.log('test A'));
test('B', () => console.log('test B'));
```

When Playwright runs this file, the output is:

```diagram
 beforeAll
 beforeEach
 test A
 afterEach
 beforeEach
 test B
 afterEach
 afterAll
```

`beforeEach` and `afterEach` wrap every test. `beforeAll` and `afterAll` run one time each.

With groups inside groups, the "before" hooks run from the outside in. The "after" hooks run from the inside out. A test inside `describe('inner')` prints this:

```diagram
 outer beforeEach
 inner beforeEach
 test A
 inner afterEach
 outer afterEach
```

> **Analogy:** A kitchen. You lay the table before each meal. You clear it after each meal. You switch the oven on once in the morning and off once at night.

In plain English: "each" hooks wrap every test. "all" hooks run once. After-hooks close things in the reverse order they were opened.

{{check:s10-hooks-after-cleanup-quiz:q1}}

### Quick win

Write down the order of events for a file with two tests.

{{exercise:s10-hooks-after-cleanup-order}}

## Concept 2: afterEach cleans up what a test made

A test often makes data: an order, a user, a file. The next test should not see that data. So the `afterEach` hook removes it.

```js
test.afterEach(async ({ request }) => {
  await request.post('/__reset');   // puts the practice shop back to its start
});
```

Now every test starts from the same clean shop. Tests do not depend on each other. You can run them in any order.

You can use the same fixtures in `afterEach` that you use in a test, for example `request` and `page`. In `afterAll` you cannot use `page`, because a page belongs to one test.

> **Common mistake:** Putting the cleanup as the last line inside the test. This looks fine. It breaks as soon as the test fails. See the next concept.

In plain English: `afterEach` is where a test tidies up after itself.

{{check:s10-hooks-after-cleanup-quiz:q2}}

## Concept 3: cleanup must not depend on success

Look at this test:

```js
test('place an order', async ({ request }) => {
  await placeOrder(request);
  expect(await countOrders(request)).toBe(2);   // fails: the count is 1
  await request.post('/__reset');               // never runs
});
```

The `expect` line throws an error. JavaScript jumps out of the test. The reset line is skipped. The order stays in the shop.

A hook does not have this problem. Playwright runs `afterEach` after a test that passed and after a test that failed. We checked this. In a file where test B failed, the output was:

```diagram
 beforeEach
 test B
 afterEach        <- still runs after the failure
 afterAll
```

You can see the same idea in plain JavaScript. The `finally` block always runs:

```js
try {
  await body();      // may throw an error
} finally {
  await cleanup();   // always runs
}
```

One more fact. After a test fails, Playwright starts a fresh worker process for the next tests. The old worker runs `afterAll`. The new worker runs `beforeAll` again. So do not trust `beforeAll` to run only once when tests fail.

> **Common mistake:** Putting cleanup in `afterAll` when every test needs a clean start. `afterAll` runs once at the end. The tests between still see each other's leftovers.

In plain English: put cleanup in a hook, not at the end of the test. Then it runs even when the test fails.

{{check:s10-hooks-after-cleanup-quiz:q3}}

### Debug mission

A teammate wrote a tiny runner. The cleanup is skipped when a test fails. Fix it.

{{exercise:s10-hooks-after-cleanup-finally}}

## Concept 4: afterAll and a fixture are other ways to clean up

`afterAll` suits one big job that you did in `beforeAll`. For example, you made one shared record and you delete it at the end.

```js
let recordId;
test.beforeAll(async ({ request }) => { /* make a record, keep its id */ });
test.afterAll(async ({ request }) => { /* delete the record with that id */ });
```

Tests in this group must only read the record. If a test changes it, the next test sees the change.

A **fixture** is another good place. The code after `await use(...)` is the cleanup, and it runs even when the test fails. You learn fixtures in Stage 11. Choose `afterEach` for a simple reset. Choose a fixture when many files need the same setup and cleanup.

In plain English: `afterAll` cleans up one shared thing. A fixture bundles setup and cleanup together.

{{check:s10-hooks-after-cleanup-quiz:q4}}

## Mini boss

Four tests place orders in the practice shop. One of them fails on purpose. Add one hook so every test starts clean.

{{exercise:s10-hooks-after-cleanup-boss}}

## Check yourself

Use the questions above as your review. Read any concept again if an answer surprised you.

> **Interview connection:** "How do you stop tests from affecting each other?" A good answer: each test makes its own data. An `afterEach` hook or a fixture removes it. The cleanup runs even when the test fails. The tests pass in any order.

## What you just unlocked

You can now keep a suite clean when tests fail. Next, the lessons on tags and annotations show how to label and skip tests honestly.
