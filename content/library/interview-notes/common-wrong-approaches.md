---
title: Common wrong approaches in SDET interviews
tags: interview, mistakes, automation, strategy
---
Purpose: a list of habits that make answers weak, with a better choice for each.

| Wrong approach | Why it fails | Better |
|---|---|---|
| "Automate everything" | Cost is high and many checks add little | Choose by risk and value |
| Fixed sleeps (`waitForTimeout`) | Too slow or too short | Wait for a condition with `expect` |
| Add retries until it is green | Hides real problems | Find the cause, keep retries low |
| XPath copied from the browser | Breaks when the layout changes | `getByRole`, `getByLabel`, `getByTestId` |
| One huge end-to-end test | Hard to debug | Small tests, set up by API |
| Tests that depend on each other | Break in parallel runs | Each test owns its data |
| Only the happy path | Misses errors and limits | Add negative and boundary cases |
| Naming only tools | Shows no thinking | Explain the problem, then the tool |
| Blaming the code or the team | Looks unhelpful | State facts and a proposal |

When you notice you started down a wrong path in the middle of an answer, say so: "I would first check X. Actually, a better first step is Y, because..." This shows good judgement.

In plain English: most weak answers choose a tool before understanding the problem. Describe the problem first.

Lessons: s07-sync-explicit-waits, s14-flaky-diagnosis, s20-test-pyramid-doubles, s20-risk-strategy-roi.
