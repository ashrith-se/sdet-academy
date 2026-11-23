> **Mission:** By the end you can read a Playwright config file, add a project, make one project wait for another, and write the command that runs just what you need.

**Time:** about 20 minutes. **Needs:** `s10-tags-annotations`.

## Hook

Your boss says: "Run the shop tests on a phone too, and sign in only once for the whole run." You do not change any test. You change one file. That file is the config.

## Honest note before we start

When you press **Run** in this academy, the academy writes its own config and runs your spec with it. You cannot change that config. So in this lesson you write config objects, and the academy reads them and checks the settings. The academy does not run your config. Real projects use the same objects in `playwright.config.js` (or `.ts`).

## Code you will see

| You see | It means |
|---|---|
| `defineConfig({ ... })` | a helper that builds the config object and checks its shape |
| `use: { ... }` | settings that every test gets, such as `baseURL` |
| `projects: [ ... ]` | a list of named runs. Each can change the settings |
| `devices['Pixel 7']` | ready-made settings for one phone or browser |

## Concept 1: the config file

Here is a small config:

```js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  expect: { timeout: 5000 },
  retries: 0,
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4320', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

Each line is one setting:

| Setting | Meaning |
|---|---|
| `testDir` | the folder with your test files |
| `timeout` | time limit for one test, in milliseconds |
| `expect.timeout` | how long one `expect` keeps trying |
| `retries` | how many times a failed test runs again |
| `workers` | how many tests run at the same time |
| `use` | settings every test gets, such as `baseURL` and `trace` |
| `projects` | the list of runs (next concept) |

A good habit: set `forbidOnly: !!process.env.CI`. It fails the run if someone leaves `test.only` in the code.

> **Analogy:** the settings page of a game. You do not change the game. You change how it plays.

In plain English: the config is one file that holds the rules for every run.

{{check:s10-config-projects-quiz:q1}}

{{exercise:s10-config-projects-fields}}

## Concept 2: projects and the browser matrix

A **project** is a named run of your tests with its own settings. Same tests, different settings:

```diagram
 your tests (tests/*.spec.js)
        |
   +----+-------------+
   |                  |
 project chromium   project mobile
 Desktop Chrome     Pixel 7 phone
 (wide screen)      (narrow screen, touch)
```

When you run all projects, each test runs once per project. The report shows the project name first, like `chromium login.spec.js ...`.

A **browser matrix** is the list of browsers and devices you test on. Typical entries are `Desktop Chrome`, `Desktop Firefox`, `Desktop Safari` and a phone. Tests that must work everywhere run on all of them.

> **Common mistake:** running every test on every project for no reason. A matrix multiplies run time. Tag a small set (for example `@smoke`) and run only that on the extra projects.

The academy has only Chromium installed. So here a matrix is something you write, and not something you can run.

In plain English: a project is the same test list run with different settings.

{{check:s10-config-projects-quiz:q2}}

## Concept 3: projects can wait for each other

Many tests need a sign-in first. You can make a **setup project** that runs first. Other projects list it in `dependencies`:

```js
projects: [
  { name: 'setup', testMatch: /.*\.setup\.[jt]s/ },
  { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
],
```

Now Playwright runs the `setup` project first. If it fails, `chromium` does not start. The name in `dependencies` must be exactly the name of another project.

> **Analogy:** a kitchen. The prep cook must finish chopping before the chef starts to cook.

In plain English: `dependencies` says "run that project first".

{{check:s10-config-projects-quiz:q3}}

{{exercise:s10-config-projects-dependency-debug}}

## Concept 4: run just what you need

You do not have to run the whole suite. Here are the common commands. Each one starts with `npx playwright test`:

```diagram
 ... tests/login.spec.js         one file
 ... tests/login.spec.js:12      the test that starts on line 12
 ... tests/shop                  every file in a folder
 ... --project=chromium          one project only
 ... -g "@smoke"                 tests that match a label
 ... --headed                    show the browser window
 ... --debug                     open the Inspector and go step by step
```

`--headed` shows the real browser while the test runs. `--debug` also pauses, so you can step through each line. Use `--debug` on one test, never on the whole suite.

Expected result when a run works: a line such as `3 passed (4.2s)`. If any test fails, the exit code is not 0.

In plain English: add a file, a line, a folder or a flag to run less. Add `--headed` or `--debug` to watch.

{{check:s10-config-projects-quiz:q4}}

{{exercise:s10-config-projects-commands}}

## Mini boss

Add a phone project to a matrix. It must wait for the setup project.

{{exercise:s10-config-projects-boss}}

## Check yourself

Finish the quiz that comes with this lesson.

> **Interview connection:** "How would you run the same tests on desktop and mobile?" A good answer says: add projects in the config, with `devices`. Then say you would keep the extra projects small, with tags, to save time. Mention `dependencies` for a shared sign-in.

## What you just unlocked

You can read a config, add a project, chain projects and write run commands. Next: workers, retries and timeouts decide how fast and how honestly your suite runs.
