---
title: How to talk about flaky tests
tags: interview, flaky, reliability, debugging
---
Purpose: show that you treat flaky tests as a problem to solve and not as bad luck.

Definition to give: a flaky test sometimes passes and sometimes fails with no change in the code.

A good answer has four steps:
1. Prove it. Run the test many times, for example `npx playwright test --repeat-each=20`, and keep the traces.
2. Find the cause. Common groups: timing (a fixed wait or a missing wait), shared data, order between tests, the environment, a real defect in the app.
3. Fix the cause. Wait for a condition, give each test its own data, remove the order link.
4. Prevent it. Keep retries low, review the "flaky" list in reports, and quarantine with an owner and a date.

Wrong answers: "I add a retry", "I add a sleep", "I delete it". A retry can be a short step. It is not a fix.

A short story to adapt: "A checkout test failed one time in ten. The trace showed the button clicked before the price loaded. I waited for the price with an assertion. Then 50 runs passed."

In plain English: say how you find the reason and how you stop it coming back.

Lessons: s14-flaky-diagnosis, s22-timing-reliability, s10-parallel-retries-timeouts, s16-gha-flaky-secrets.
