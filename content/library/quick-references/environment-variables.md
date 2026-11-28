---
title: Environment variables used with Playwright
tags: process.env, CI, PWDEBUG, PLAYWRIGHT_HTML_OPEN, PLAYWRIGHT_BROWSERS_PATH, DEBUG
---
Purpose: set a value from outside the code, without editing files.

| Variable | Effect |
|---|---|
| `CI` | Not a Playwright setting. Many CI systems set it. Configs read it with `process.env.CI`. |
| `PWDEBUG=1` | Opens the Inspector. `--debug` is the shortcut. |
| `DEBUG=pw:api` | Prints each Playwright call to the terminal. |
| `PLAYWRIGHT_HTML_OPEN=never` | Do not open the HTML report in a browser after a run. |
| `PLAYWRIGHT_BROWSERS_PATH` | Folder where browsers are stored. |
| `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` | Skip the browser download on install. |
| `PLAYWRIGHT_LAST_RUN_OUTPUT_FILE` | Path of the last-run file used by `--last-failed`. |

Set a variable for one command:

```bash
# Git Bash, macOS or Linux
BASE_URL=http://127.0.0.1:4320 npx playwright test
# PowerShell
$env:BASE_URL = 'http://127.0.0.1:4320'; npx playwright test
```

```ts
use: { baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:4320' }
```

In plain English: an environment variable is a named note that your terminal passes to the program.

Common mistake: saving a password in the config file. Read it from `process.env` and keep real secrets out of Git.

See lesson s13-environments-secrets and lesson s14-logging-breakpoints.
