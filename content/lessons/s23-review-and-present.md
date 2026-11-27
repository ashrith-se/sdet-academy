> **Mission:** By the end you can review a pull request, explain a design trade-off, and present coverage, gaps and return on automation with real numbers.

**Time:** about 20 minutes. **Needs:** `s23-defect-reports-rca` and `s20-framework-review`.

## Hook

Monday morning. A developer sends you a pull request with new tests. Later, the product owner asks: "Are we safe to release?" And your lead asks you to explain why the team uses a page object. Three conversations, one skill: say clear, true things to different people.

## Code you will see

| You will see | It means |
|---|---|
| `{ changeId, kind, problem, suggestion }` | one review comment |
| `kind: 'blocking'` | this must be fixed before the merge |
| `filter((r) => r === 'passed')` | keep only the passed results |
| `!list.includes('passed')` | the list does not contain `'passed'` |

## Concept 1: code review and automation PR review

A **pull request (PR)** is a proposed change that a teammate reads before it joins the main code. When you review a test PR, ask:

1. **Does each test check a result?** A test with no assertion can never fail.
2. **Is there a typed secret?** Passwords and tokens must come from a store.
3. **Are there fixed pauses?** Wait for a condition instead.
4. **Is the same code copied?** Repeated selectors belong in one place.
5. **Can I read the test name?** It should say the area, the action and the result.
6. **Is the data private to the test?**

Mark each comment with a kind:
- `blocking`: must be fixed before merge (a secret, a test that cannot fail)
- `suggestion`: would improve it, but can wait
- `question`: you do not understand yet
- `praise`: something good. Say it. People repeat what is praised.

Write the problem and the suggestion apart. The problem says what is wrong. The suggestion says what to do. Comment on the code, never on the person. End with a decision: `approve`, `request-changes` or `comment`. If any comment is blocking, the decision is `request-changes`.

> **Analogy:** a proofreader marks the errors in a draft and also writes "great opening". The writer learns and keeps their motivation.

In plain English: find the problems, rank them, be kind, and give a clear decision.

{{check:s23-review-and-present-quiz:q1}}

## Concept 2: explain the architecture and its trade-offs

When someone asks "why is the framework built like this?", describe it in three short parts: **what it is**, **why**, and **what it costs**.

Example. The framework uses page objects (one class per page, with methods like `pay()`).
- **What:** the selectors for a page live in one file.
- **Benefit:** when the page changes, you fix one file, not 40 tests.
- **Cost:** one more layer to learn, and a bad page object hides what the test does.
- **When not to use it:** a tiny script with one test.

A **trade-off** is a choice where you gain one thing and give up another. Every design has them. An answer that says "it is the best" shows you did not look at the cost.

```diagram
 choice: page objects
 gain:   one place to fix           cost: one more layer
```

In plain English: say what you chose, what you gain, what it costs, and when you would not use it.

{{check:s23-review-and-present-quiz:q2}}

## Concept 3: coverage, risks and known gaps

**Coverage** here means how much of the plan has real proof. Be careful with the number.

- Count only tests that **passed**. A skipped test proved nothing.
- A test that failed is not coverage. It is a finding.
- An area with no passed test is a **known gap**.

Example results: checkout has 2 passed tests. Login has 1 passed and 1 skipped. Search has 1 failed and 1 skipped. Four of seven tests passed, so coverage is 57 percent. Search is a known gap.

When you tell people, say the number AND the gaps AND the risk: "Search has no passing test. It is a high-risk area, so I suggest we do not release until it is fixed."

> **Common mistake:** reporting "100 percent run" when some tests were skipped or failed. A number that hides gaps is worse than no number.

In plain English: count only what passed, and always say what is missing.

{{check:s23-review-and-present-quiz:q3}}

## Concept 4: collaboration, strategy and return on automation

Different people need different words.

| Person | What they need |
|---|---|
| Developer | Exact steps, evidence, the likely cause |
| Product owner | Risk in business words, what is covered, what is not |
| Another QA | The strategy, the data rules, how to run the tests |
| Manager | A few numbers: run time, flaky rate, hours saved, gaps |

When you present a strategy, use this order.

1. The **goal**.
2. The **risks**, with scores.
3. The **plan**: what you test and at which level.
4. The **gaps**: what you do not test, and why.
5. The **return**: build and maintenance cost against time saved.

Rule: every number in your note must come from real data. If you cannot point to the source, leave the number out. Give each number a unit.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

In plain English: tell each person what they need, and never state a number you cannot prove.

{{exercise:s23-review-and-present-claims-quickwin}}

{{check:s23-review-and-present-quiz:q4}}

## Debug mission

A coverage summary says 100 percent, but two tests were skipped and one area has no passing test. Fix the two functions that build the summary.

{{exercise:s23-review-and-present-coverage-debug}}

## Boss challenge

Review a supplied pull request. Find the real problems, rank them, choose a decision, and write a trade-off for the page object.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

{{exercise:s23-review-and-present-pr-boss}}

## Check yourself

{{check:s23-review-and-present-quiz:q5}}

Finish the quiz at the end of the page.

> **Interview connection:** "How do you give feedback in a code review?" A good answer: comment on the code and not the person, mark what is blocking, suggest a fix, praise good work, and finish with a clear decision.

> **Interview connection:** "How do you present test results to a product owner?" A good answer: give the passed share, name the known gaps and their risk, and say what you recommend. Use numbers you can prove.

## What you just unlocked / next

You can review a PR, explain a trade-off, report coverage with its gaps, and present a strategy with real numbers. This finishes the enterprise strategy and communication path.
