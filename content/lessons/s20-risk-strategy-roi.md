> **Mission:** By the end you can keep test data safe, choose tests by risk within a time budget, and work out when automation pays back.

**Time:** about 20 minutes. **Needs:** `s20-test-pyramid-doubles`, `s13-test-data-basics` and `s05-explore-risk-pairwise`.

## Hook

It is Thursday. The release is tomorrow at noon. You have 40 minutes of test time and 12 possible tests. Your manager asks: "What will you run, and what will you skip?" Guessing is not an answer. In this lesson you learn a method that you can explain to anyone.

## Code you will see

| You will see | It means |
|---|---|
| `likelihood * impact` | multiply two numbers |
| `[...tests].sort(...)` | copy a list, then sort the copy |
| `b.risk - a.risk` | sort with the biggest risk first |
| `continue` | skip this item and go to the next one |
| `Math.ceil(2.1)` | round up to 3 |

## Concept 1: data and state

A test needs data: a user, a product, a cart. The **state** is what the system remembers right now. If test A changes the state and test B reads it, the tests depend on each other. Then the order changes the result.

Three safe habits:
1. **Each test makes its own data.** Create a new user for each test, with a unique name.
2. **Each test cleans up**, or the system is reset before each run (the practice app has a reset call).
3. **Never share a changing thing.** Read-only data (a product list) may be shared. A cart may not.

```diagram
 BAD:   test A --> [shared cart] <-- test B     (order matters)
 GOOD:  test A --> [cart A]      test B --> [cart B]
```

Use synthetic data only: names and numbers that belong to no real person.

> **Analogy:** a shared whiteboard in a meeting room. If two groups use it at once, nobody can read it. Give each group its own board.

In plain English: every test starts clean and leaves nothing behind.

{{check:s20-risk-strategy-roi-quiz:q1}}

## Concept 2: risk-based coverage and test selection

You cannot test everything. So test what is most likely to break and most painful when it does.

**Risk score = likelihood x impact.** Likelihood is how likely a defect is, from 1 to 5. Impact is how bad it is, from 1 to 5.

| Area | Likelihood | Impact | Score |
|---|---|---|---|
| checkout | 4 | 5 | 20 |
| search | 4 | 3 | 12 |
| promo banner | 2 | 1 | 2 |

Now **select** tests. Sort the areas by score, highest first. Take tests while the time budget lasts. If one test does not fit, skip it and try a shorter one.

{{exercise:s20-risk-strategy-roi-score-quickwin}}

Two more rules keep the plan balanced:
- The top risk gets tests at two levels (for example an API test and an end-to-end test).
- Slow end-to-end tests are a minority of the time.

Everything you do not cover is a **known gap**. You write it down and say it out loud. A hidden gap is a surprise later. A named gap is a decision.

> **Common mistake:** choosing the tests that are easiest to automate, and not the tests that protect the most important areas.

In plain English: score the risks, test the biggest first, and name what you skipped.

{{check:s20-risk-strategy-roi-quiz:q2}}

## Concept 3: maintenance cost and return on automation

An automated test is not free. You pay to **build** it once. You pay to **maintain** it every month: fixing it when the page changes, and reading its failures. You get back the manual time you no longer spend.

Example numbers:
- A manual check takes 45 minutes. The automated run needs 3 minutes of attention.
- It runs 20 times a month.
- Building it takes 40 hours. Maintenance takes 4 hours a month.

Work it out:
1. Hours saved per month = (45 - 3) x 20 / 60 = 14 hours.
2. Net per month = 14 - 4 = 10 hours.
3. Break-even = 40 / 10 = 4 months.

After 4 months the automation has paid for itself. A test that runs once a year, or that breaks every week, may never pay back.

> **Analogy:** buying a coffee machine. It costs money now, and it needs cleaning. It saves money only if you drink enough coffee.

In plain English: ROI means return on investment. It tells you how long until the saved time is larger than the cost.

{{check:s20-risk-strategy-roi-quiz:q3}}

## Concept 4: readable tests and code review

A test is read many more times than it is written. A reader must see in ten seconds what it proves.

A readable test:
- has a name that says the area, the action and the result: `checkout: pays with a valid card and sees the order number`
- has one reason to fail
- uses names, not numbers like `3000`, for waits and limits
- hides noise (login steps, setup) in helpers

In code review, a teammate reads your change before it is merged. Review for these things: does the test check a result, is the name clear, is data private to the test, and is there a fixed pause?

In plain English: write the test so the next person can read it without asking you.

{{check:s20-risk-strategy-roi-quiz:q4}}

## Debug mission

A test picker is meant to choose the highest-risk tests in the time budget. It chooses the wrong ones. Find the two bugs.

{{exercise:s20-risk-strategy-roi-selection-debug}}

## Boss challenge

Plan a 40-minute risk-based strategy for the practice shop. Choose tests, name the gaps, and work out the break-even time.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

{{exercise:s20-risk-strategy-roi-strategy-boss}}

## Check yourself

{{check:s20-risk-strategy-roi-quiz:q5}}

Finish the quiz at the end of the page.

> **Interview connection:** "How do you decide what to automate?" A good answer: score risks by likelihood and impact, automate stable, repeated and high-risk checks first, and name what you leave out.

> **Interview connection:** "How do you show the value of automation?" A good answer: compare build and maintenance cost with the time saved per run, and give a break-even time.

## What you just unlocked / next

You can choose tests by risk, plan around a time budget and show a break-even time. Next: the end-to-end strategy lesson, then team standards.
