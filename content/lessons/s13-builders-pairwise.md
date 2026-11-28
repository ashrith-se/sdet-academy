> **Mission:** By the end you can build test data in steps with a builder. You can keep builders from sharing data. You can shrink a big table of combinations with pairwise testing.

**Time:** about 18 minutes. **Needs:** `s13-test-data-basics` and `s13-data-driven`.

## Code you will see

| You see | It means |
|---|---|
| `new UserBuilder()` | makes one builder object |
| `.withPlan('pro')` | one step. It changes one thing |
| `return this` | gives back the builder, so calls can be chained |
| `[...list]` | a copy of a list |
| `new Set(...)` | a collection with no repeated values |

## Hook

A signup form has 3 browsers, 3 operating systems and 3 languages. That is 27 combinations. Nobody wants 27 slow tests. Another teammate writes a test user with 12 fields. Each test needs a different user, and the copy-and-change code is now 400 lines.

Two ideas fix both. A builder makes data in small steps. Pairwise testing makes the table smaller.

## Concept 1: builders for test data

A **builder** makes an object step by step. It starts with a valid object. Each step changes one thing.

```js
const user = new UserBuilder().withPlan('pro').withoutTerms().build();
```

Read it from left to right: "a user on the pro plan who did not accept the terms". The test says what is special about the data and nothing else.

How it works inside:

```js
class UserBuilder {
  constructor() { this.user = { name: 'Test User', email: 'user1@example.test', plan: 'free', acceptedTerms: true }; }
  withPlan(plan) { this.user.plan = plan; return this; }
  withoutTerms() { this.user.acceptedTerms = false; return this; }
  build() { return { ...this.user }; }
}
console.log(new UserBuilder().withPlan('pro').withoutTerms().build());
```

Expected output:

```
{ name: 'Test User', email: 'user1@example.test', plan: 'pro', acceptedTerms: false }
```

Three rules make a builder safe:
1. It starts **valid**. A test breaks only the one thing it names.
2. Every step returns `this`, so steps can be chained.
3. `build()` returns a **copy**. Later steps must not change an object that was already built.

A factory with overrides, `makeUser({ plan: 'pro' })`, is simpler. Use a builder when there are many optional steps or when the steps have names that read like a sentence.

> **Analogy:** ordering a sandwich. The bread and the filling are standard. You say "add cheese, no onions". You do not describe the whole sandwich again.

In plain English: a builder starts with good data, and each step changes one thing.

{{exercise:s13-builders-pairwise-builder-quick}}

{{check:s13-builders-pairwise-quiz:q1}}

## Concept 2: builders must not share data

What if two builders use the same list? The second order then contains the first order's items.

```js
const sharedItems = [];                       // outside the class: shared
class OrderBuilder {
  constructor() { this.items = sharedItems; } // every builder uses the same list
}
```

This is the same bug as a shared cart in two tests. The order of the tests now changes the result. Create the list inside the constructor: `this.items = []`. Return a copy from `build()`.

> **Common mistake:** a variable at the top of the file that a class changes. Every builder, and every test, shares it.

In plain English: each builder owns its own data.

{{check:s13-builders-pairwise-quiz:q2}}

## Debug mission

Two orders share items. The tests pass alone and fail together. Find what is shared.

{{exercise:s13-builders-pairwise-shared-debug}}

## Concept 3: pairwise testing

Say a form has three **factors** (things that can change), each with three **values**. All combinations give 3 x 3 x 3 = 27 rows.

Most bugs need only one or two values to show up. "The form fails on Safari with the German language" is a bug about a **pair**: Safari and German. **Pairwise testing** keeps few rows, but every pair of values appears in at least one row.

A small example with 2 values each: browser, system and language.

| Row | Browser | System | Language |
|---|---|---|---|
| 1 | chromium | windows | en |
| 2 | chromium | mac | de |
| 3 | firefox | windows | de |
| 4 | firefox | mac | en |

All combinations would be 8 rows. These 4 rows cover every pair. For example the pair chromium and de is in row 2. The pair mac and en is in row 4. Check the other ten pairs yourself.

With 3 values each, there are 27 pairs to cover (3 factor pairs x 9 value pairs). One row covers 3 pairs. So at least 9 rows are needed. A good method finds about 10 rows, not 27.

```diagram
 all combinations:  27 rows  ----pairwise---->  about 10 rows
 every PAIR of values still appears at least once
```

How can a program choose the rows? A simple way is greedy. In every round it gives each row a **score**: how many of its pairs are not covered yet. It keeps the row with the highest score. It stops when every pair is covered.

Pairwise is not magic. It can miss a bug that needs three values at the same time. Add extra rows for combinations that you know are risky, such as the most common browser with the most common language.

> **Analogy:** a tasting menu. You do not serve every combination of food. You make sure every pair of flavours meets at least once.

In plain English: pairwise keeps a small table where every pair of values meets at least once.

{{check:s13-builders-pairwise-quiz:q3}}

## Boss challenge

Finish the greedy score. The 27-row table must shrink, and every pair must stay covered.

{{exercise:s13-builders-pairwise-pairwise-boss}}

## Check yourself

{{check:s13-builders-pairwise-quiz:q4}}

{{check:s13-builders-pairwise-quiz:q5}}

> **Interview connection:** "How do you test a form with many options?" A good answer: group values into equal classes, test the edges, then use pairwise to reduce the combinations. Say what pairwise can miss (bugs that need three values) and add the risky combinations by hand.

## What you just unlocked

You can build safe test data with builders and shrink big tables with pairwise testing. Next: environments and secrets, or the data-driven lesson again with a smaller table.
