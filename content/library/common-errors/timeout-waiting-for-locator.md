---
title: Timeout exceeded while waiting for a locator
tags: error, timeout, locator, actionability, click
---
Purpose: explain why an action waits and then fails, and how to find the reason.

Real message (action timeout set to 1500 ms, text not on the page):

```text
TimeoutError: locator.click: Timeout 1500ms exceeded.
Call log:
  - waiting for getByText('Nothing here')
```

Cause: Playwright waits until the element exists and is ready (visible, stable, enabled, able to receive clicks). Nothing matched, or it never became ready, before the time ran out.

Check in this order:
1. Is the text or role spelled the same as on the page? Check capitals and spaces.
2. Is the page the one you expect? Check the URL and look at the screenshot or trace.
3. Is the element inside an iframe? Use `page.frameLocator(...)`.
4. Is something covering it, or is it disabled? The call log then lists those reasons.
5. Did an earlier step not finish? Add an `expect` for the earlier result.

Do not raise the timeout first. A longer wait only makes the same failure slower.

In plain English: Playwright looked for the thing for a while and never found a usable one. Read the call log. It says what it was waiting for.

Lessons: s07-sync-autowaiting, s14-failure-reading, s14-trace-screenshots.
