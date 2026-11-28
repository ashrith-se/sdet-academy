---
title: Reporters, show-report and merge-reports
tags: reporter, html, blob, show-report, merge-reports, shard, junit, json
---
Purpose: pick a reporter, open the HTML report, and join the results of shards.

Reporters named in `--help`: `list`, `line`, `dot`, `json`, `junit`, `null`, `github`, `html`, `blob`, `perfetto`.

| Command | What it does |
|---|---|
| `npx playwright test --reporter=dot` | Short output, one dot for each test. |
| `npx playwright test --reporter=list,html` | Several reporters, comma-separated. |
| `npx playwright test --add-reporter=json` | Add a reporter to those in the config. |
| `npx playwright show-report` | Open the last HTML report. |
| `npx playwright show-report <folder>` | Open a report folder, or a `.zip` with `index.html` at the top. |
| `npx playwright show-report --port 9400` | Choose the port (default 9323). |
| `npx playwright show-report --host 127.0.0.1` | Choose the host (default `localhost`). |
| `npx playwright merge-reports <dir> --reporter html` | Join blob reports from `<dir>` into one report. |

Sharded run, then merge:

```bash
npx playwright test --shard=1/2 --reporter=blob
npx playwright test --shard=2/2 --reporter=blob
npx playwright merge-reports ./blob-report --reporter html
```

In plain English: when tests run on many machines, each makes a blob file. `merge-reports` joins them into one report.

Common mistake: opening the HTML file with a double-click. Some features need a server. Use `show-report`.

Set `PLAYWRIGHT_HTML_OPEN=never` to stop the report opening by itself after a run.

See lesson s15-reporters and lesson s16-gha-scale-matrix-shard.
