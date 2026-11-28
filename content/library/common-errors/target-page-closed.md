---
title: Target page, context or browser has been closed
tags: error, closed, frame detached, navigation, async
---
Purpose: explain errors where the page disappears or changes during a step.

Real message (Playwright 1.63.0, calling `page.goto` after `page.close()`):

```text
Error: page.goto: Target page, context or browser has been closed
```

Common causes:
- A missing `await`. The test ended and Playwright closed the page while a step still ran.
- Your code closed the page or context, then used it again.
- The test hit its timeout, and cleanup closed the page.
- A popup or tab was closed by the app.

Fix: check every Playwright call has `await`. Look for `forEach(async ...)`, which does not wait. Use `for ... of` with `await`.

Two related errors. These were not reproduced here, so the wording can differ slightly between versions:
- Frame was detached: the iframe was removed or reloaded while you used it. Get the frame again after the page settles, or use `page.frameLocator(...)`, which looks up the frame each time.
- Navigation interrupted by another navigation: a second page change started before the first one finished. Wait for the first with `await page.waitForURL(...)` before the next step.

In plain English: the page was gone, or changed, while your code was still using it. Most of the time, an `await` is missing.

Lessons: s02-async-pitfalls-await, s08-frames-iframes, s14-flaky-diagnosis.
