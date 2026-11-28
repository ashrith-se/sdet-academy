> **Mission:** By the end you can name the test level for a check, plan an API test with its dependencies, and build a stub, a fake and a mock.

**Time:** about 20 minutes. **Needs:** `s05-test-levels` and `s19-mock-scenarios`.

## Hook

Your team has 400 end-to-end tests. They take two hours. Last Monday the card gateway was down for ten minutes. Sixty tests failed, and none of them was a real bug. A lead asks you: "Which of these checks should not be end-to-end at all?" This lesson gives you the tools to answer.

## Code you will see

| You will see | It means |
|---|---|
| `() => 0.2` | a small function that always returns 0.2 |
| `{ ...initial }` | a copy of an object |
| `calls.push({ to, subject })` | add one record to the end of a list |
| `async () => ({ ok })` | a function that gives its answer later, as a promise |

## Concept 1: levels and their boundaries

Think of one feature: "pay for an order". You can check it in five ways.

- **Unit:** one small function. Example: the function that adds tax. No browser, no network.
- **Component:** one piece of the page on its own. Example: the card form, with fake data.
- **Integration:** two real parts working together. Example: the orders code and the database.
- **Contract:** the agreed shape of a message between two services. Example: the order API always returns `id` and `total`.
- **End-to-end (E2E):** the whole system, from the browser to the database.

```diagram
 more tests, fast, cheap          few tests, slow, costly
 +---------+---------------+-------------+-----------+
 |  unit   |  component /  |  contract   |   E2E     |
 |         |  integration  |             |           |
 +---------+---------------+-------------+-----------+
 small boundary  ------------------------->  whole system
```

The **boundary** is the edge of what a test touches. A small boundary gives a fast test and a clear failure. A big boundary gives more confidence, but it is slow and breaks for more reasons.

> **Analogy:** a car factory checks each bolt, then each engine, then the whole car on a road. You do not drive every car to find a loose bolt.

In plain English: use the smallest level that can catch the problem.

{{check:s20-test-pyramid-doubles-quiz:q1}}

## Concept 2: API test strategy and service dependencies

An API test calls the server directly, with no browser. It is fast. It is a good place to check rules such as "an empty cart cannot be paid".

Most services depend on other services. The orders service needs a database, a payment gateway and an email service. These are **dependencies**. Draw them before you plan tests.

```diagram
  test --> orders API --> database        (yours, local, fast)
                     \--> card gateway    (other organization, paid)
                      \-> email service   (other organization, slow)
```

For each dependency ask three questions. Do I own it? Is it fast? Can it cost money or send real mail? Your answers decide what you replace with a test double in the next concept.

A good API strategy has three groups of tests:
1. **Rules:** wrong input gives the right error (status 400 or 422).
2. **Happy path:** a valid order gives status 201 and a total.
3. **Contract:** the response keeps its agreed fields.

> **Common mistake:** testing a rule in the browser that you could test through the API in 50 milliseconds.

### Worked example: a contract test

A **contract test** checks the agreed shape of a message. It does not check the business rule. It checks names and types. Here the contract says: an order response has `id` (a number) and `total` (a number, in cents).

```js
function checkOrderContract(body) {
  const problems = [];
  if (typeof body.id !== 'number') problems.push('id must be a number');
  if (typeof body.total !== 'number') problems.push('total must be a number');
  return problems;
}

const real = { id: 7, total: 1999 };       // what the real API sends
const stub = { id: 7, total: '19.99' };    // what our test double sends

console.log(checkOrderContract(real));
console.log(checkOrderContract(stub));
```

Expected output:

```
[]
[ 'total must be a number' ]
```

An empty list means the contract holds. The stub sends `total` as text, but the real API sends a number. Every test that uses this stub would pass, and the real shop would break. The contract test finds the drift.

Run the same check on the real response and on the stub. Both must give an empty list.

In plain English: a contract test checks the shape of a message, so a double cannot drift away from the real service.

{{check:s20-test-pyramid-doubles-quiz:q-gap1}}

In plain English: draw the dependencies, then test each rule at the API.

{{check:s20-test-pyramid-doubles-quiz:q2}}

## Concept 3: test doubles: stub, fake and mock

A **test double** is a stand-in for a real part. There are three kinds.

| Kind | What it does | Example |
|---|---|---|
| **Stub** | Gives a fixed answer. | The tax service always says 0.2. |
| **Fake** | A simple working copy. It keeps state. | A cart that keeps items in memory. |
| **Mock** | Records how it was used, so a test can check it. | A mailer that records each `send`. |

Example. The shop function `totalWithTax(price, getRate)` asks a service for the rate. In a test you pass a stub:

```js
const rate = () => 0.2;
totalWithTax(100, rate); // 120
```

Expected result: `120`. The test no longer needs the tax service. The answer never changes, so the test never flakes.

> **Analogy:** a stub is a recorded voice that always says the same line. A fake is a small practice kitchen that really cooks. A mock is a notebook that writes down every visit.

In plain English: a stub answers, a fake behaves, a mock remembers.

{{exercise:s20-test-pyramid-doubles-stub-quickwin}}

{{check:s20-test-pyramid-doubles-quiz:q3}}

## Concept 4: mock it, or use a real local service?

Doubles are useful but they have a price. A double can be wrong. It may say "ok" when the real service says "error". Then your tests pass and the real system breaks.

Use this rule of choice:

| Situation | Choice |
|---|---|
| Another organization owns it | double |
| It costs money or sends real messages | double |
| It is slow or often down | double |
| You own it, it runs on your machine, and it is fast | real |
| It is the part you are testing | real |

The practice app in this academy is a real local service. Your API tests call it for real. They do not pretend. You use a double only for parts you cannot run safely, such as a real card gateway.

Also keep one contract test for each double. It checks that the real service still has the shape the double copies. That way the double does not drift away from the truth.

> **Common mistake:** mocking your own database in every test. Then no test ever proves that your queries work.

In plain English: double what you do not control. Run your own fast parts for real.

{{check:s20-test-pyramid-doubles-quiz:q4}}

## Debug mission

A fake cart "remembers too much". Two tests share one cart, and quantities are wrong. Find both bugs.

{{exercise:s20-test-pyramid-doubles-fake-debug}}

After you fix it, think about why the bug mattered. A fake that shares state between tests makes tests depend on their order. That is a classic cause of flaky tests.

## Boss challenge

Build a fake, a stub and a mock for an order function. Then decide what to double and what to run for real.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

{{exercise:s20-test-pyramid-doubles-boss}}

## Check yourself

{{check:s20-test-pyramid-doubles-quiz:q5}}

Finish the quiz at the end of the page.

> **Interview connection:** "What is the difference between a stub, a fake and a mock?" A good answer: a stub returns fixed answers, a fake is a simple working version with state, and a mock records calls so you can check them. Then add when you would use each.

> **Interview connection:** "What do you mock in an end-to-end test?" A good answer: only what you cannot control, such as a paid gateway. You keep your own system real, and you add a contract test so the double stays true.

## What you just unlocked / next

You can choose the right level for a check, draw service dependencies and build three kinds of test doubles. Next: how to choose which tests to run first when time is short.
