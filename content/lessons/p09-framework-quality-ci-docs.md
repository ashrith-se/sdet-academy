> **Mission:** By the end you can set up reports, traces and parallel runs for a framework. You can read and fix a CI workflow. You can write a README that a new teammate can follow. You can review a framework with a checklist.

**Time:** about 30 minutes. **Needs:** `p09-framework-fixtures-pom-api`, `s10-parallel-retries-timeouts` and `s10-config-projects`.

The honest limit from lesson 1 still holds. Each exercise is one file of the framework. The CI exercise checks a YAML text with a parser. The academy never starts a real build server, so it does not claim that your workflow ran in the cloud.

## Hook

A test fails at night on the build server. Next morning nobody can say why. There is no report, no trace and no screenshot. The README does not say how to run the test on a laptop. Someone adds `test.only` to debug and forgets it, so CI runs one test and says "green".

This lesson fixes each of those holes.

## Requirements and acceptance criteria for this lesson

| Req | Acceptance criterion | Checked by |
|---|---|---|
| F8 | On CI: 2 retries, 2 workers, `forbidOnly`, html report that does not open. Locally: no retries. Trace is `on-first-retry`. | Milestone 4 |
| F9 | The workflow uses `npm ci`, installs the browser before the tests, reads the password from secrets, uploads the report even on failure, and has a time limit. | Failure scenario |
| F10 | The README has the six sections and the exact run commands in code blocks. It holds no password value. | Milestone 5 |
| F11 | The review lists exactly the findings that exist, in checklist order. | Final task |

## Concept 1: reports, traces and parallel runs

**Reporting.** A **reporter** decides how results are shown. The `list` reporter prints one line per test in the terminal. The `html` reporter saves a report folder that you can open and browse. On a build server set `open: 'never'`, because nobody is there to look at a browser.

**Traces.** A **trace** is a recording of a test run. You can replay it step by step with a snapshot of the page at each step. The setting `trace: 'on-first-retry'` records only when a test is retried. This keeps the files small and still gives you evidence for flaky tests. Open one with `npx playwright show-trace trace.zip`.

**Parallel runs.** Playwright can run test files at the same time in separate **workers**. With `fullyParallel: true` tests inside one file may also run at the same time. This is only safe when tests do not share state. That is why every test in Project 3 reset the shop and used unique data.

**Retries.** A retry runs a failed test again. On CI two retries reduce noise from rare failures, and Playwright marks a test that passed on retry as **flaky**. On your computer use no retries, so you see a flaky test at once.

| Setting | On CI | On your computer |
|---|---|---|
| `retries` | 2 | 0 |
| `workers` | 2 | chosen by Playwright |
| `forbidOnly` | true | false |
| reporter | `list` and `html` (never opens) | `list` |
| `trace` | `on-first-retry` | `on-first-retry` |

> **Analogy:** a flight recorder. You do not need it on every flight. You need it when something goes wrong.

In plain English: the same tests, with different settings on CI and on your computer, chosen by one function.

{{exercise:p09-framework-quality-ci-docs-playwright-config}}

{{check:p09-framework-quality-ci-docs-quiz:q1}}

## Concept 2: a CI workflow

A **workflow** is a YAML file that tells a build server what to do on each push. YAML is a text format with keys and indentation. Stage 16 teaches it in full. Here is the short version. This is a safe workflow for the framework.

```text
steps:
  - checkout the code
  - set up Node 24
  - npm ci                                         installs exactly the locked versions
  - npx playwright install --with-deps chromium    installs the browser
  - npx playwright test                            runs the tests
  - upload the report, even when tests fail
```

Four details matter.

| Detail | Why |
|---|---|
| `npm ci` | It installs exactly what `package-lock.json` says. Two runs get the same packages. |
| Browser install before the tests | Without a browser, every test fails at once. |
| `${{ secrets.TEST_PASSWORD }}` | The password comes from the secret store. It is never typed in the file. |
| `if: ${{ !cancelled() }}` on the upload | The report is uploaded exactly when tests fail, which is when you need it. |

Also set `timeout-minutes`. A stuck test must not run for hours.

In the exercise file, a secret reference is written with a backslash: `\${{ secrets.NAME }}`. This is because the YAML sits inside a JavaScript text. The backslash is not part of the YAML.

In plain English: a pipeline is a short, ordered list. Each step has a reason.

This is a **failure scenario**. A workflow has five problems. Fix them all.

{{exercise:p09-framework-quality-ci-docs-debug-workflow}}

## Concept 3: documentation and onboarding

**Onboarding** means helping a new teammate start. The README is the first file they read. A good README answers seven questions in order.

| Question | README section |
|---|---|
| What is this? | Title and one sentence |
| What do I need? | Requirements |
| How do I install it? | Setup |
| How do I run the tests? | Run the tests |
| How do I choose an environment and set a secret? | Environments and secrets |
| Where do things live? | Folder structure |
| How do I add a test? | Add a new test |

The README names the variables, such as `TEST_PASSWORD`. It never holds a value. The academy checks a README by its structure: headings, code blocks and names. It cannot judge how well you write, so ask a teammate to follow it on a clean computer.

**Standards.** Teams also keep their code tidy with tools. A **linter** such as ESLint reads the code and reports problems, for example a promise that you forgot to await. A **formatter** such as Prettier rewrites the layout so everyone's code looks the same. Run both before you commit. Stage 12 covered them in `s12-framework-standards`.

In plain English: write the README for the person who starts on Monday.

{{exercise:p09-framework-quality-ci-docs-readme}}

## Concept 4: reviewing a framework

A review is a checklist. It turns "this feels messy" into findings that a person can fix.

| Id | Question | Fails when |
|---|---|---|
| structure | Are the folders tests, pages, fixtures and config there? | A folder is missing |
| readme | Is there a README with a run command? | No README, or no run command |
| web-address-in-tests | Are web addresses typed inside tests? | Yes |
| secrets-in-repo | Is a password or token typed in a file? | Yes |
| locators-in-tests | Are locators written inside tests? | Yes |
| no-fixtures | Do fixtures prepare data and pages? | They are not used |
| no-trace | Can a failure be replayed? | The trace setting is `off` |
| hard-waits | Are there fixed sleeps? | One or more |
| shared-state | Does a test need another test first? | Yes |
| no-ci | Does CI run the tests on each push? | No workflow file |

## Final task: the checklist as code

Six checks are written. You add four. Then `reviewFramework` can look at a description of any framework and list its problems.

{{exercise:p09-framework-quality-ci-docs-boss}}

{{check:p09-framework-quality-ci-docs-quiz:q2}}

## Framework review checklist

Use this list for a real framework, outside the academy.

- [ ] A new teammate can install and run one test in under 15 minutes by following the README.
- [ ] Settings differ by environment, and a wrong environment name gives a clear error.
- [ ] Secrets come from the environment or the secret store, and logs mask them.
- [ ] Tests contain no web addresses, no locators and no fixed sleeps.
- [ ] Page objects find, tests decide.
- [ ] Data comes from factories. Unique values are unique.
- [ ] The API client throws on failure with the status and the path.
- [ ] Each test runs alone and in any order.
- [ ] CI uses `npm ci`, installs the browser, uploads the report on failure and has a time limit.
- [ ] A failed test leaves evidence: a report, a trace and a screenshot.
- [ ] You have seen each important test fail for a planted or real defect.

> **Interview connection:** "What goes into a production-ready Playwright framework?" A strong answer names the parts. These are config and environments, page objects and components, fixtures, API helpers and data factories. They also include logging that hides secrets, reports and traces, parallel runs, a CI workflow and a README. A strong answer also says how you proved it works. You used a review checklist and tests that fail for planted defects.

## What you just unlocked

You finished Project 9. You can plan, build and review the parts of a team test framework. Each part was proved by a hidden test. The next step is to put the parts into a real repository on your own computer, and run your own CI.
