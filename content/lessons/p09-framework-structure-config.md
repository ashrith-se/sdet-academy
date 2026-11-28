> **Mission:** By the end you can plan the folders of a test framework. You can write the environment and configuration code that keeps web addresses and secrets out of tests. You can keep passwords out of logs.

**Time:** about 25 minutes. **Needs:** `s12-framework-structure` and `s12-framework-standards`.

This is Project 9: an enterprise Playwright framework. It has three lessons. Read the next section first. It tells you honestly what you build here.

## What this project can and cannot do

A real framework has many files in many folders. The academy runs **one learner file at a time**. The runner gives each exercise its own folder and its own config. So you cannot build a whole multi-file framework inside the academy.

Instead you build **one file of the framework per exercise**. Each file is a real part that you could copy into a real project. Hidden tests import your file and check what it does. Some tests call the real practice shop. The page object and fixture exercise uses one file with a small model inside it.

> **Common mistake:** thinking that green exercises mean "I built a framework". You built and proved the parts. Putting them in a real repository, with real folders, is your next step. The review checklist in lesson 3 helps you do it.

## Requirements and coverage

| Id | Requirement | Where you practise it |
|---|---|---|
| F1 | JavaScript and TypeScript versions | Every exercise has both |
| F2 | Folder structure | This lesson, as a plan |
| F3 | Configuration and environments | Exercises 1 and 3 of this lesson |
| F4 | Logs without secrets | The failure scenario of this lesson |
| F5 | Data factories | Lesson 2, exercise 1 |
| F6 | API helpers and service classes | Lesson 2, exercises 3 and 4 |
| F7 | Page objects, components, fixtures and sign-in | Lesson 2, exercise 2 |
| F8 | Reporting, traces, parallel runs | Lesson 3, exercise 1 |
| F9 | A CI example | Lesson 3, exercise 2 |
| F10 | Documentation | Lesson 3, exercise 3 |
| F11 | A review checklist | Lesson 3, final task |

Synthetic data only. The local app is the practice shop at the address in the config.

## Hook

Lena starts on Monday. The test project has 80 files in one folder. The staging address is typed in 40 tests. The staging password is in a file called `notes.txt`. On Tuesday the staging address changes. Lena must edit 40 files.

A framework with a plan avoids all of this.

## Concept 1: the plan, and how the parts depend on each other

Here is the plan for your framework.

```diagram
  my-framework/
    config/       environments.ts  config.ts       <- this lesson
    utils/        logger.ts                        <- this lesson
    data/         factories.ts                     <- lesson 2
    api/          shop-api.ts  api-client.ts       <- lesson 2
    pages/        ProductsPage.ts                  <- lesson 2
    components/   ProductCard.ts                   <- lesson 2
    fixtures/     fixtures.ts                      <- lesson 2
    tests/        *.spec.ts
    playwright.config.ts  README.md  .github/workflows/tests.yml   <- lesson 3
```

The parts depend on each other in one direction only.

```diagram
  tests -> fixtures -> pages / api -> config
                          |
                          +-> utils (logger)
```

A test never builds a page object itself. It asks a fixture for one. A page object never reads a web address. It gets it from the config. This is **dependency management**: each part receives what it needs.

> **Analogy:** a kitchen. The chef does not grow the vegetables. Someone brings them. The chef can cook anywhere.

In plain English: each part gets its helpers from outside. Then you can change one part without breaking the others.

{{check:p09-framework-structure-config-quiz:q1}}

## Concept 2: environments in one table

The same tests must run on your computer, on a staging server and, for read-only checks, on production. The settings differ for each. Put them in **one table**, and let tests ask by name.

| Environment | Address | Writes allowed |
|---|---|---|
| `local` | `http://127.0.0.1:4320` | yes |
| `staging` | `https://staging.shop.example.test` | yes |
| `production` | `https://shop.example.test` | no |

A function `getEnvironment(name)` returns one row. It has three rules:

1. No name means `local`.
2. A known name returns its row.
3. An unknown name throws an error that lists the choices.

```text
getEnvironment('staging').baseUrl  ->  https://staging.shop.example.test
getEnvironment('prod')             ->  Error: Unknown environment "prod". Choose one of: local, staging, production.
```

A clear error at the start is better than a strange failure ten minutes later.

In plain English: one table, one function, and a helpful error for a wrong name.

{{exercise:p09-framework-structure-config-env-table}}

## Concept 3: secrets and logs

A **secret** is a value that must stay private, such as a password or a token. Two rules protect secrets.

1. **Configuration is separate from code.** The code reads a secret from an environment variable such as `TEST_PASSWORD`. The value is never typed in a file.
2. **Logs never show secrets.** A log is the list of notes your tests print while they run. CI keeps logs, and many people can read them.

A logger can hide secrets with a **masking** step. It replaces each secret with stars before it writes the line.

```text
before: login with password Password123!
after:  login with password ********
```

Masking has traps. A secret may appear twice in one line. A secret may be empty. A secret may contain characters that look special, such as `$` or `*`. Treat each secret as plain text.

Good logs also have a prefix and a level.

```text
[shop] INFO login with password ********
[api] WARN slow answer
[api] ERROR request failed
```

In plain English: hide secrets before you write the line, not after.

This is a **failure scenario**. A logger leaks the test password into the CI log. Find the bug.

{{exercise:p09-framework-structure-config-debug-secret-leak}}

## Concept 4: one config loader

Tests should not read `process.env` all over the place. One function reads it once and returns a **typed** object. Typed means that every field has a known kind: `workers` is always a number, `ci` is always true or false.

| Variable | Meaning | Default |
|---|---|---|
| `TEST_ENV` | which environment | `local` |
| `BASE_URL` | replaces the address from the table | the table value |
| `TEST_USER` | the user email | `user@example.test` |
| `TEST_PASSWORD` | secret. Required outside local. | local only: `Password123!` |
| `CI` | `true` on a build server | false |
| `WORKERS` | whole number from 1 to 16 | 2 on CI, else 1 |

The loader checks the values. A bad value stops the run with a clear message. It also has a `describeConfig` function that prints the settings for the log. The password is shown as stars.

## Acceptance criteria for this lesson

| Req | Acceptance criterion | Checked by |
|---|---|---|
| F3 | `getEnvironment` returns the right row and throws for `prod`, `toString` and `STAGING`. | Milestone 1 |
| F4 | Every copy of a secret is hidden. An empty secret does nothing. | Failure scenario |
| F3 | `loadConfig` applies defaults, checks `WORKERS`, requires `TEST_PASSWORD` outside local, and never prints the password. | Final task |
| F3 | The config logs in to the real practice app. | Final task |

## Final task: load the configuration safely

You write three open places in `config/config.ts`. The last hidden test uses your config to log in to the real practice shop.

{{exercise:p09-framework-structure-config-boss}}

{{check:p09-framework-structure-config-quiz:q2}}

> **Interview connection:** "How do you handle environments and secrets in a test framework?" A strong answer: one config module reads environment variables once and returns a typed object. Addresses come from a table by environment name. Secrets come from the environment or the CI secret store. They are never in the repository, and a logger masks them.

## What you just unlocked

You have the plan of a framework. You have its config and logger. Next you add data factories, an API service class, a page object and fixtures.
