> **Mission:** By the end you can set retries only on CI and keep secrets out of a file. You can also read a failed pipeline and write a safe nightly run.

**Time:** about 20 minutes. **Needs:** `s16-gha-scale-matrix-shard` and `s14-flaky-diagnosis`.

## Hook

Monday morning. The nightly run is red. Last Friday it was green with no code change. A teammate says, "Just run it again." It passes. Everyone moves on.

Two weeks later the same test fails for a real customer. The retry had hidden a real bug. In this lesson you learn to use retries with care, read a failed run, and keep passwords safe.

**Honest note:** the academy never runs a real pipeline. Your workflow is text in a template string. A hidden test reads it as YAML and checks its shape. The retry exercise checks a small function that behaves like your `playwright.config`.

## Code you will see

| You will see | It means |
|---|---|
| `process.env.CI` | a value GitHub sets to `true` on its machines |
| `a ? b : c` | choose `b` if `a` has a value, otherwise `c` |
| `\${{ secrets.NAME }}` | read a secret. Write a backslash before `$` inside a template string. |
| `'30 2 * * 1-5'` | a cron text: minute, hour, day, month, weekday |

The backslash is only for the template string. In a real `.yml` file you write `${{ secrets.NAME }}`.

## Concept 1: retries, flaky tests and `forbidOnly`

A **retry** runs a failed test again. A **flaky** test fails, then passes on a retry with no change to the code. Example output of a run:

```diagram
 Running 40 tests using 2 workers
   1 flaky
     [chromium] > checkout.spec.ts:12 > pay with card
   39 passed
 exit code 0     <- green, but one test is flaky
```

In the Playwright config you set retries only on CI:

```diagram
 export default defineConfig({
   retries:    process.env.CI ? 2 : 0,
   forbidOnly: !!process.env.CI,
 });
```

- On your computer, `retries` is 0. You see every failure at once.
- On CI, a slow shared machine can cause one bad run. Two retries help.
- `forbidOnly` fails the run if a test still has `test.only`. A forgotten `only` would run one test and skip all the rest.

**Retries hide a problem.** A flaky test means something is unstable: the test, the product or the environment. Read the flaky list each week and fix the causes. Stage 14 showed how, in the lesson `s14-flaky-diagnosis`.

> **Analogy:** a smoke alarm that goes off and then stops by itself. You do not take out the battery. You find the smoke.

In plain English: retries are a safety net for a bad moment, not a fix for a bad test.

{{check:s16-gha-flaky-secrets-quiz:q1}}

{{exercise:s16-gha-flaky-secrets-config-quickwin}}

{{check:s16-gha-flaky-secrets-quiz:q2}}

## Concept 2: failure triage in a pipeline

**Triage** means looking at a problem and deciding what it is and who should look at it. When a pipeline is red, follow three steps.

```diagram
 1. READ THE LOG      which job, which step, which test, what error
        |
 2. OPEN THE EVIDENCE the report and trace artifact:
        |             screenshot, steps, network calls
        |
 3. DECIDE            product bug | test bug | environment
```

How to decide:

| What you see | Likely cause |
|---|---|
| The page shows a wrong value or an error message | product bug |
| The test clicks too early, or uses a fragile selector | test bug |
| Many tests fail at the start, such as "connection refused" | environment |
| The same test passes on retry | flaky: look for timing or shared data |

To open a trace you downloaded, run `npx playwright show-trace trace.zip` on your own computer. The trace shows each step as a picture.

To keep this evidence, the workflow must **upload** the report even when tests fail. Use `if: ${{ !cancelled() }}` on the upload step. Add `retention-days: 14` under `with:`. **Retention** is how many days GitHub keeps the file before it deletes it. Shorter is cheaper and safer.

> **Common mistake:** an upload step with no `if:`. When a test fails, the later steps are skipped. The report you need most is never saved.

> **Check the version.** This lesson uses `actions/upload-artifact@v4`. Look at the action's page on GitHub to see the current one.

In plain English: read the log, open the trace, then decide who owns the problem.

{{check:s16-gha-flaky-secrets-quiz:q3}}

## Concept 3: secrets and environments

A **secret** is a value you keep out of the file, such as a password or a token. You store it in the repository settings on GitHub. The workflow reads it like this:

```diagram
 env:
   PRACTICE_PASSWORD: ${{ secrets.PRACTICE_PASSWORD }}
```

Rules to follow:

- **Never put a password in the YAML file.** Everyone who can read the repository can read it. It also stays in the Git history after you delete it.
- GitHub **masks** secrets in logs. It replaces the text with `***`. This only works for the exact text. A changed copy, such as an encoded one, is not hidden.
- **Never print a secret.** Do not use `echo` on it.
- GitHub does not give secrets to workflows that run from pull requests from forks.

An **environment** is a named place such as `staging`. A job joins it with `environment: staging`. An environment has its own secrets, and it can ask a person to approve before the job runs.

```diagram
 jobs:
   nightly:
     environment: staging      <- uses secrets saved for "staging"
```

The password in this academy is synthetic. A real password never goes in a lesson or a file.

In plain English: the file holds the name of the secret. GitHub holds the value.

{{check:s16-gha-flaky-secrets-quiz:q4}}

## Debug mission

A team wanted a run every weekday at 02:30 UTC. It never runs. A reviewer also found a password in the file.

{{exercise:s16-gha-flaky-secrets-secrets-debug}}

Root cause: the cron fields were in the wrong order. `2 30` means minute 2, hour 30. There is no hour 30, so it never matches. The right text is `30 2 * * 1-5`. The password was typed straight into `env`. A secret reference keeps it out of the file.

## Concept 4: the nightly run

A **scheduled** workflow starts by itself at a set time. You use it for a long suite that is too slow for every pull request.

```diagram
 on:
   schedule:
     - cron: '15 1 * * *'     <- every day at 01:15 UTC
   workflow_dispatch:         <- also a "Run" button
```

Facts to remember:

- The five fields are minute, hour, day-of-month, month, day-of-week.
- Times are in UTC.
- A schedule runs from the default branch of the repository.
- A start can be a few minutes late when GitHub is busy.
- `workflow_dispatch` adds a button so a person can start the run by hand. It is handy for tests.

A safe nightly workflow also has `permissions: contents: read`, a `timeout-minutes`, an `environment`, secrets and a report upload with `retention-days`.

In plain English: a nightly run is a normal workflow with a clock, and it needs the same safety rules.

{{check:s16-gha-flaky-secrets-quiz:q5}}

## Boss challenge

Finish a safe nightly workflow.

{{exercise:s16-gha-flaky-secrets-nightly-boss}}

> **Interview connection:** "A test is flaky in CI. What do you do?" A good answer finds the cause first: read the log, open the trace, compare it with passing runs. It says retries only keep the run green and the flaky list must be fixed. Add that secrets live in the platform and never in the repository.

## What you just unlocked

You can use retries without hiding problems, triage a red pipeline, keep secrets safe and write a nightly workflow. You have now covered the whole pipeline topic for Playwright on GitHub Actions.
