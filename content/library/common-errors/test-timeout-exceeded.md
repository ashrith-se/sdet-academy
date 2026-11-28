---
title: Test timeout of 30000ms exceeded
tags: error, timeout, test timeout, config, slow tests
---
Purpose: explain the difference between a whole-test timeout and a single-action timeout.

Real message (the number is your test timeout; here it was set to 1500):

```text
Test timeout of 1500ms exceeded.
```

The default test timeout is 30000 ms (30 seconds). It covers the whole test, including fixtures and hooks. By default a single action has no time limit of its own. It can use all the time the test has left, and the failure then says `locator.click: Test timeout of 30000ms exceeded`. If you set `actionTimeout` in `use`, the message starts with `locator.click: Timeout 5000ms exceeded` instead (see the locator timeout entry).

Causes:
- One step waited a long time, and the sum of steps went over the limit.
- The test does too much. Split it.
- A promise never finishes (a missing `resolve`, or an event that never comes).
- The app or the server is slow.

Fix: find the slow step in the trace or the HTML report. Remove needless waits. Only after that, raise the limit for one test with `test.setTimeout(60_000)` or `test.slow()`, or for all tests with `timeout` in the config.

In plain English: the whole test used all of its time. Find the slow part first. Do not just give it more time.

Lessons: s10-parallel-retries-timeouts, s22-timing-reliability, s14-trace-screenshots.
