---
title: Trace modes and show-trace
tags: trace, show-trace, trace viewer, retain-on-failure, on-first-retry
---
Purpose: record what happened in a test, and open the recording.

Trace modes for `--trace` (from `--help`): `on`, `off`, `on-first-retry`, `on-all-retries`, `retain-on-failure`, `retain-on-first-failure`, `retain-on-failure-and-retries`.

| Mode | Meaning |
|---|---|
| `on` | Record every test. Big files. |
| `off` | Do not record. |
| `on-first-retry` | Record when a test is retried the first time. Common in CI. |
| `retain-on-failure` | Record every test, keep the file only when it fails. |

```bash
npx playwright test --trace on
npx playwright show-trace test-results/login-fails/trace.zip
```

| `show-trace` option | Meaning |
|---|---|
| `[trace]` | Path or URL of the trace zip. |
| `-b, --browser <type>` | Browser to open the viewer in. |
| `-h, --host`, `-p, --port` | Serve the viewer on a host and port. |

In the viewer: click an action in the list. You see the page before and after, the network calls, the console, and the error.

In config: `use: { trace: 'on-first-retry' }`.

In plain English: a trace is a recorded movie of the test with a time slider.

Common mistake: setting `retries: 0` and `trace: 'on-first-retry'`. No retry happens, so no trace is saved. Use `retain-on-failure`.

See lesson s14-trace-screenshots.
