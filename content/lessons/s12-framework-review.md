> **Mission:** By the end you can review test code for common problems, change code without changing what it does, and explain a design choice in an interview.

**Time:** about 15 minutes. **Needs:** `s12-framework-standards`.

## Code you will see

| You see | It means |
|---|---|
| `total >= 50` | true when `total` is 50 or more |
| `total > 50` | true when `total` is more than 50 |
| `for (const rule of rules)` | do the next lines once for each item of `rules` |
| `{ choice: 'x', reason: 'y' }` | an object: two labelled values |

## Hook

Sam opens a pull request (a request to add code to the shared project). A teammate must review it. The code runs, and the tests pass. Is it good?

A review asks more than "does it run?". It also asks: will this hurt us in six months?

## Concept 1: reviewing a framework

A **code smell** is a small sign of a bigger problem. The code works today, but it will cost time later. Here are five you will meet often:

| Smell | What it looks like | Better |
|---|---|---|
| hard-coded wait | `await page.waitForTimeout(5000)` | a web-first assertion that waits for a state |
| duplicated locator | the same locator in 14 files | one page object |
| giant page class | one class with 90 methods | split by page and component |
| secret in code | a password typed in a file | an environment variable |
| unclear name | `test('test 1')`, `doStuff()` | a name that says the behaviour |

A good review comment is kind, specific and gives a reason. "This wait is a guess. Can we wait for the cart badge instead?" is better than "bad code".

> **Analogy:** a home inspector. The house stands today. The inspector finds the pipe that will leak next winter.

In plain English: a review looks for things that will hurt later, and says why.

{{exercise:s12-framework-review-quick}}

{{check:s12-framework-review-quiz:q1}}

## Concept 2: safe refactoring

**Refactoring** means changing how code is written without changing what it does. The rule is simple. The behaviour must stay the same, and you must be able to prove it.

Safe steps:
1. Make sure tests cover the code. If not, add one first.
2. Change one small thing.
3. Run the tests. Green? Continue. Red? Undo the last step.

Where do refactors go wrong? At the **limits**. Look at this old code:

```ts
if (total >= 50) return 0;     // 50 counts as free shipping
```

If a refactor writes `total > 50`, then exactly 50 is not free any more. The difference shows only at the edge. So always test the exact limits: 19.99, 20, 20.01.

In plain English: change the shape, keep the behaviour, and test the edges.

{{check:s12-framework-review-quiz:q2}}

## Debug mission

A teammate moved shipping rules into a table. Now one total gives a different cost. Find the edge that broke.

{{exercise:s12-framework-review-debug}}

The cause: `>` was written where `>=` was needed. A refactor must keep the same rule at every edge.

## Concept 3: test intent versus implementation

**Intent** is what the test wants to prove: "a user can place an order". **Implementation** is how to do it: click here, type there.

Keep them apart:

```ts
// Intent: reads like the requirement.
test('a user can place an order', async () => {
  await shop.addProduct('Assertion Mug');
  await shop.placeOrder();
  expect(await orders.latestTotal()).toBe('9.99');
});
```

All the clicking sits in page objects. When the page changes, only the page object changes. The test still says the same sentence.

If a test must be read together with five helper files to understand it, the intent is hidden. If a page object contains `expect(total).toBe(19.98)`, a business rule is hidden in the wrong place.

In plain English: tests say what. Page objects say how.

{{check:s12-framework-review-quiz:q3}}

## Concept 4: explaining your choices

In an interview you must also say **why**, and what it **costs**. A short pattern helps:

1. **Decision:** "I put locators in page objects."
2. **Reason:** "So a page change needs one edit."
3. **Cost:** "It adds files, so small projects may not need it."

Every choice has a cost. Naming the cost shows you understand the choice.

> **Common mistake:** saying "it is best practice" and stopping. That is not a reason. Give the reason in your own words.

**Honest note:** this lesson cannot mark a written explanation. The academy has no tool for that. The Mini boss checks that you choose the best fix and the best reason from lists. Practise saying the three parts out loud, too.

## Mini boss

Review four problems of a flawed framework. For each one, choose the fix and the reason.

{{exercise:s12-framework-review-boss}}

## Check yourself

{{check:s12-framework-review-quiz:q4}}

> **Interview connection:** "Tell me about a design trade-off you made." Use the pattern: decision, reason, cost. Example: "We moved shared helpers from a big base page into small components. Pages became easier to change. The cost was a few more files and one rule: build parts in the constructor."

## What you just unlocked

You can review a framework, refactor safely and explain your choices. That is the Stage 12 skill set. In Stage 13 you learn to manage test data.
