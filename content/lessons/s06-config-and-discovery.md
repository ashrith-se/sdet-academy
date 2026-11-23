> **Mission:** By the end you can read a Playwright config file, fix a wrong setting, and predict which files Playwright runs.

**Time:** about 15 minutes. **Needs:** `s06-install-project-setup`.

**Practised with small files.** The academy reads the settings from a plain object. A real config uses a helper called `defineConfig`, but the settings have the same names.

## Hook

A teammate runs the tests and sees one line:

```text
Error: No tests found
```

The test files exist. They are good files. Playwright just never looked at them. The reason is almost always in the config.

## Code you will see

| You will see | It means |
|---|---|
| `export default { ... }` | the one object this file gives to Playwright |
| `testDir: './tests'` | a setting: a name, a colon, a value |
| `'**/*.spec.js'` | a file pattern: `*` means "any letters" |
| `[ 'a', 'b' ]` | a list of values |

## Concept 1: the config file

The **config file** holds settings that apply to all tests. It is named `playwright.config.ts` (or `.js`). Here is a small one:

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4320',
    headless: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
```

Read it one line at a time:

- `testDir` is the folder where test files live.
- `timeout` is how long one test may take, in milliseconds.
- `use` holds options for every test. `baseURL` is the start of every address. With it, a test can write `page.goto('/shop.html')`.
- `projects` is a list of setups. Each project has a name and a browser.

Other settings you will meet soon are `retries`, `workers` and `reporter`.

> **Analogy:** the settings page of an app. You set things once, and every screen follows them.

In plain English: the config says where the tests are and how to run them.

{{check:s06-config-and-discovery-quiz:q1}}

{{check:s06-config-and-discovery-quiz:q2}}

{{exercise:s06-config-and-discovery-testdir}}

## Concept 2: how Playwright finds tests

Playwright finds tests by looking in `testDir`. It keeps only the files whose names match a pattern. This is called **test discovery**.

The default pattern accepts names that end with `.spec` or `.test`, then a script ending:

| File | Found? |
|---|---|
| `login.spec.ts` | yes |
| `cart.test.js` | yes |
| `helpers.ts` | no (no `.spec` or `.test`) |
| `notes.md` | no (not a script) |

You can change the rule with `testMatch`. You can skip files with `testIgnore`. If the rule finds nothing, you get `Error: No tests found`.

You can see what Playwright found, without running anything:

```text
npx playwright test --list
```

> **Common mistake:** naming a test file `login.ts` and wondering why it never runs. Add `.spec`.

In plain English: only files in `testDir` with the right name ending are tests.

{{check:s06-config-and-discovery-quiz:q3}}

{{check:s06-config-and-discovery-quiz:q4}}

## Debug mission

A config has a `testMatch` pattern. It does not match the real file names. Fix it.

{{exercise:s06-config-and-discovery-debug}}

## Concept 3: ignoring files

`testIgnore` is a list of patterns for files Playwright must skip. For example, `'**/old/**'` skips every file inside any folder named `old`. The files stay on disk. They are just not collected.

In plain English: `testIgnore` hides files from Playwright, without deleting them.

{{check:s06-config-and-discovery-quiz:q5}}

## Mini boss

Use both rules together. Decide which of seven files Playwright runs.

{{exercise:s06-config-and-discovery-boss}}

> **Interview connection:** "Your CI says No tests found. What do you do?" A good answer starts with `--list` to see what is found. Then check `testDir`, `testMatch` and the file name endings. Then check that you run the command from the right folder.

## What you just unlocked

You can read a config, fix `testDir` and `testMatch`, and predict test discovery. Next you will write and run your first real test.
