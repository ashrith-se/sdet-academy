---
title: expect(locator).toBeVisible() failed and similar
tags: error, expect, assertion, toBeVisible, toHaveText
---
Purpose: read a failed web assertion and decide whether the app or the test is wrong.

Real message, element exists but is hidden:

```text
Error: expect(locator).toBeVisible() failed

Locator:  locator('#h')
Expected: visible
Received: hidden
Timeout:  1500ms

Call log:
  - Expect "toBeVisible" locator('#h') with timeout 1500ms
  - waiting for locator('#h')
    13 × locator resolved to <p id="h">Hi</p>
       - unexpected value "hidden"
```

Real message, wrong text:

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('h1')
Expected: "Bye"
Received: "Hello"
```

How to read it:
- `Expected` is what your test wants. `Received` is what the page had at the end.
- `locator resolved to <...>` means the element was found. The value was wrong.
- If the call log says `waiting for locator(...)` with no element, the locator found nothing.

Decide: if the page is right and the test is wrong, fix the test. If the page is wrong, you may have found a defect. Write a report.

In plain English: web assertions retry until the time ends. This message is the last thing they saw.

Lessons: s07-assertions-core, s07-assertions-retry-soft, s14-failure-reading.
