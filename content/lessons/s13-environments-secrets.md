> **Mission:** By the end you can run the same tests in different environments, read settings from environment variables with safe defaults, and keep secrets out of code, logs and git.

**Time:** about 15 minutes. **Needs:** `s02-modules-json`.

## Code you will see

| You see | It means |
|---|---|
| `process.env.BASE_URL` | the value of the environment variable `BASE_URL`, or `undefined` if it is not set |
| `a ?? b` | `a` if it is set, else `b` |
| `a \|\| b` | `a` if it is not empty, else `b` |
| `throw new Error('text')` | stop and show `text` |
| `Record<string, string \| undefined>` (TypeScript) | an object of named texts, where a value may be missing |

## Hook

Omar's tests pass on his laptop. On the build server they log in to the real organization website, because the address was typed in the test. They create 40 fake orders in production. A real customer sees one.

The tests were fine. The setup was not. Where and as whom a test runs must be a setting, not code.

## Concept 1: environment variables and base URLs

An **environment variable** is a named value that lives outside your code. The computer or the build server sets it before the program starts.

```
BASE_URL=https://staging.example.test
```

Your code reads it with `process.env.BASE_URL`. A **base URL** is the start of every web address the tests use. Then `page.goto('/login.html')` goes to `BASE_URL` plus `/login.html`.

In Playwright, you set it once in `playwright.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: { baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:4320' },
});
```

Always give a **safe default**. Here the default is the practice app on your own computer. Someone who forgets to set the variable gets a harmless run.

In plain English: the address is a setting from outside, with a safe default.

{{exercise:s13-environments-secrets-quick}}

{{check:s13-environments-secrets-quiz:q1}}

## Concept 2: dev, test, staging, production

An **environment** is a place where the app runs.

| Environment | What it is | Safe for tests that create data? |
|---|---|---|
| `dev` | a developer's own computer | yes |
| `test` | a shared place for automated tests | yes |
| `staging` | a copy of the real site, for last checks | usually yes |
| `production` | the real site that real people use | **no** |

The same tests run in each place. Only the settings change: the base URL, the users, and which tests may run. A `TEST_ENV` variable picks the set.

Tests that create or delete data must refuse to run against production. Better to stop early with a clear message than to find out later.

In plain English: same tests, different settings, and a hard stop for production.

{{check:s13-environments-secrets-quiz:q2}}

## Concept 3: secrets

A **secret** is a value that gives access: a password, a key, a token. Rules:

1. **Never type a secret in code.** Code is shared and saved for years in git.
2. **Never print a secret** in a log or an error message.
3. **Never commit a `.env` file.** Add `.env` to `.gitignore`. Commit a `.env.example` with the names and no values.
4. Give the secret to the program from outside: a local `.env` file, or the secret store of the build server.

A `.env` file looks like this:

```
USER_EMAIL=user@example.test
USER_PASSWORD=change-me
```

Node can load it with `node --env-file=.env your-script.js`. The practice shop passwords in this course are made up and public. Real passwords never are.

A leak is easy to make. Look at this log line. It shows the password:

```ts
return `baseUrl=${config.baseUrl} user=${config.user} password=${config.password}`;
```

The fix prints `password=***`.

> **Common mistake:** deleting a leaked secret from the file and committing again. The old value stays in git history. A leaked secret must be **replaced** (changed) at its source.

In plain English: secrets come from outside, are never shown, and are never committed.

## Debug mission

A teammate logs the settings of each run. The line includes the password. Hide it.

{{exercise:s13-environments-secrets-debug}}

{{check:s13-environments-secrets-quiz:q3}}

## Concept 4: validation and reproducibility

**Environment validation** means checking the settings at the start. If something is missing, stop at once with a clear message. A test that fails after ten minutes with "undefined is not a function" wastes time. A start-up message "USER_PASSWORD is not set" saves it.

A run is **reproducible** when someone else can repeat it and get the same result. That needs the same code, the same settings and the same data. Help it by printing the settings that are safe to show (environment name, base URL), and by keeping all other settings in one place.

In plain English: check early, fail clearly, and make runs repeatable.

## Mini boss

Finish `loadConfig`. It chooses the base URL, checks the password and refuses production.

{{exercise:s13-environments-secrets-boss}}

## Check yourself

{{check:s13-environments-secrets-quiz:q4}}

> **Interview connection:** "How do you handle environments and credentials?" A good answer: base URL and users come from environment variables with safe defaults. Secrets live in a local `.env` (ignored by git) or the build server's secret store. Config is validated at start. Tests that write data refuse production. Logs never show secrets.

## What you just unlocked

You can make a test suite safe to run in many places. Next: a database, so your tests can check what the app really saved.
