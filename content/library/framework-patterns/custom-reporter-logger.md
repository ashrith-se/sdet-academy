---
title: Custom reporter and logger
tags: reporter, logging, reporting, CI
---
Purpose: show results in the form your team needs, and add useful notes to failures.

Built-in reporters come first. Set them in config:

```ts
reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],
```

A small custom reporter is a class with optional methods:

```ts
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class SlowTestReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    if (result.duration > 10_000) console.log(`SLOW: ${test.title} (${result.duration} ms)`);
  }
}
```

Add it with `reporter: [['./reporters/slow-test-reporter.ts']]`.

For notes inside a test, use `test.step('name', async () => { ... })`. Steps show in the HTML report and in the trace.

When not to use it: when the built-in HTML, JUnit or JSON output already gives what you need. Never log passwords or tokens.

In plain English: a reporter listens while tests run and writes a summary. Start with the built-in ones.

Lessons: s15-reporters, s14-logging-breakpoints.
