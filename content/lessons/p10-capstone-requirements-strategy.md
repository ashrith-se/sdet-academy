> **Mission:** By the end you can turn a one-page requirement into testable criteria. You can score risks with numbers, and you can choose tests inside a time budget.

**Time:** about 25 minutes. **Needs:** `s20-risk-strategy-roi` and the shop project `p03-ecommerce-history-assessment`.

## The capstone in four parts

This is the last project of the academy. You act as the SDET (software developer in test) for one small feature: the checkout of the practice shop. Everything is made up. The shop runs on your own computer.

| Part | Lesson | What you produce |
|---|---|---|
| 1 | this lesson | criteria, risks, a test plan |
| 2 | `p10-capstone-build-suite` | a suite: UI test, API test, network mock |
| 3 | `p10-capstone-debug-run` | a repaired suite, a config, honest run numbers |
| 4 | `p10-capstone-report-explain` | a report, a limits list, the final assessment |

Each part has guided milestones, a failure scenario or a debug mission, and one independent challenge. The checks run automatically. The academy checks facts and structure. It cannot judge how well you write, so ask a teammate to read your texts.

> **Honest limits of this capstone:** the academy runs your tests in one Chromium browser with one worker. It does not run real CI (continuous integration, a server that runs your tests on every change). It does not run Firefox or WebKit. You will build the files for those, but you will not see them run here.

## Hook

On Monday a product owner hands you one page. It says "checkout should be fast and secure". The release is on Friday. You have 30 minutes of test time. Where do you start? You start by turning words into rules that a test can check.

## Code you will see

| You will see | It means |
|---|---|
| `{ id: 'R2', text: '...' }` | an object: one requirement with an id and a text |
| `likelihood * impact` | multiply two numbers |
| `['R9', 'R10']` | a list of two ids |
| `true` / `false` | yes / no |

## Concept 1: acceptance criteria

Here is a requirement from the shop team. "Shipping costs $5.00 when the subtotal is under $50.00. Otherwise shipping is free."

Can a test check it? Yes. A cart of $25.00 must show shipping $5.00. A cart of $54.00 must show $0.00. The rule has numbers and a clear condition.

Now read this one. "Checkout should feel fast and easy to use." Can a test check it? No. Fast for whom? How many seconds? No test can say yes or no.

An **acceptance criterion** is a rule with a clear yes or no. You write it as an example with numbers.

```diagram
  Requirement:  shipping is $5.00 under $50.00, else free
                       |
          +------------+-------------+
          v            v             v
      $25.00 ->     $50.00 ->     $49.99 ->
      ship $5.00    ship $0.00    ship $5.00
      total $30.00  total $50.00  total $54.99
```

Look at the middle example. "Under $50.00" does not include exactly $50.00. This is a **boundary value**: the number on the line. Defects like to hide there. So always write the value on the line and one value on each side.

For a requirement that has no rule, you do not guess. You write a **question** for the product owner. A good question asks for a number or a rule: "How many seconds may the confirmation take?"

> **Analogy:** a requirement is a wish. An acceptance criterion is a receipt: it says exactly what you get.

> **Common mistake:** testing what you think the requirement means. When two people read it differently, ask first.

In plain English: turn each wish into examples with numbers. Ask about every wish you cannot turn into numbers.

{{check:p10-capstone-requirements-strategy-quiz:q1}}

{{exercise:p10-capstone-requirements-strategy-criteria}}

## Concept 2: risks as numbers

You cannot test everything. So you test what is most likely to break and most painful when it does.

You met this in Stage 20. Here it is again for checkout. **Risk score = likelihood x impact.** Likelihood is how likely a defect is (1 to 5). Impact is how bad it is for the user (1 to 5).

| Area | Likelihood | Impact | Score |
|---|---|---|---|
| shipping-total | 4 | 5 | 20 |
| double-submit | 3 | 5 | 15 |
| confirmation-total | 3 | 4 | 12 |
| address-validation | 4 | 3 | 12 |

Why is shipping-total on top? Money is involved, and the rule has a boundary. A wrong total costs the user money or costs the shop money.

Two areas have the score 12. You need a **tie rule** so the order is the same for everybody. In this lesson the higher impact goes first. Write the rule in your plan.

> **Analogy:** a weather forecast says "70 percent rain" and "storm warning". You carry an umbrella for the first one. You stay home for the second one. Likelihood and impact are two different questions.

In plain English: multiply the two numbers, sort from high to low, and write down your tie rule.

{{check:p10-capstone-requirements-strategy-quiz:q2}}

{{exercise:p10-capstone-requirements-strategy-risks}}

{{check:p10-capstone-requirements-strategy-quiz:q3}}

## Concept 3: choose tests inside a budget

You have 30 minutes. The candidate tests have a **level** and a cost in minutes.

| Level | What it is | Speed |
|---|---|---|
| unit | one small rule as a function | very fast |
| api | requests to the server, no browser | fast |
| e2e | end to end: a real browser clicks through pages | slow |

Four rules make a plan balanced:
1. Every area with a score of 12 or more has at least one test.
2. The top area has tests at two different levels.
3. The slow e2e tests are at most 60 percent of the total time.
4. The total is at most the budget.

Then write what you did not cover. A **known gap** is an area with no test, with a short reason. A named gap is a decision. A hidden gap is a surprise on Friday.

Also write your **assumptions**: things you believe but did not check. For example: "I assume the shipping rule will not change."

```diagram
 score 20  shipping-total   [api 4 min] [e2e 9 min]   covered
 score 15  double-submit    [api 5 min]               covered
 score 12  confirmation     [api 5 min]               covered
 score 12  address          [api 4 min]               covered
 score  9  error-message    (no test)                 known gap
 score  6  order-history    (no test)                 known gap
```

> **Common mistake:** choosing the tests that are easy to write, not the tests that protect the most important areas.

In plain English: cover the high scores first, mix the levels, and name what you left out.

{{check:p10-capstone-requirements-strategy-quiz:q4}}

{{exercise:p10-capstone-requirements-strategy-plan}}

{{check:p10-capstone-requirements-strategy-quiz:q5}}

## Review checklist for this part

Copy this list for your next project.

- [ ] Does every requirement have an id?
- [ ] Is each requirement either testable or turned into a question?
- [ ] Does every criterion have an example with numbers, including the boundary?
- [ ] Does each risk have a likelihood, an impact and a score?
- [ ] Is the tie rule written down?
- [ ] Does the plan fit the time budget?
- [ ] Are the gaps and the assumptions written down?

## Check yourself

The end quiz has five questions about criteria, boundaries, tie rules, gaps and what the academy can check.

> **Interview connection:** "How do you decide what to test when you have no time?" A good answer names a risk score (likelihood x impact), a time budget, a mix of test levels, and a list of known gaps that you tell the team.

## What you just unlocked

You can turn a vague page into rules, numbers and a plan. Next you build the suite for the high-risk areas in `p10-capstone-build-suite`.
