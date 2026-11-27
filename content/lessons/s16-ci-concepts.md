> **Mission:** By the end you can explain what a pipeline is, name its parts, and read a pipeline trigger. You can also say which tests run when, and what you must never touch.

**Time:** about 18 minutes. **Needs:** `s05-git-branches-merges` and `s10-parallel-retries-timeouts`.

## Hook

You fix a small bug and save your work. Ten minutes later, a message appears on the team page: "Build failed". You did not press anything. A computer you never saw ran all the tests for you.

That computer was part of a pipeline. In this lesson you learn the words people use about pipelines, and how to read one.

**Honest note:** this lesson has no code to run. The academy does not connect to any build server. You practise by reading small examples and answering questions.

## Concept 1: what CI/CD means

First an example. A team of five people changes one shop app all day. Each person adds small changes. Once an hour, a robot takes the newest code, builds it and runs the tests. If a test fails, the robot tells the team at once.

That robot work has a name.

- **CI** means **continuous integration**. Every change is joined with the team's code, then built and tested, often.
- **CD** means **continuous delivery** (or **continuous deployment**). The tested code is made ready to release, or is released.

Tests run in a pipeline for three reasons. A bug is found minutes after it is made. Nobody has to remember to run the tests. Everybody sees the same result.

```diagram
 You save  --->  Robot builds  --->  Robot tests  --->  Team sees
 a change        the code             the code           pass or fail
```

> **Analogy:** a pipeline is like a bag check at an airport. Every bag goes through the same steps, in the same order, for every person.

In plain English: CI/CD means a robot builds and tests every change, so problems show up early.

{{check:s16-ci-concepts-quiz:q1}}

## Concept 2: pipeline, job, step, runner, artifact

Here is a small pipeline, written in GitHub Actions style. You do not need to write it. Only read it.

```diagram
 name: Shop tests            <- the pipeline (called a workflow)
 on: [push]
 jobs:
   test:                     <- a job named "test"
     runs-on: ubuntu-latest  <- the runner
     steps:
       - run: npm ci         <- step 1
       - run: npx playwright test    <- step 2
       - uses: actions/upload-artifact@v4   <- step 3
         with:
           name: report
           path: playwright-report/
```

In plain English, line by line:

- The pipeline is called "Shop tests".
- It starts on every push. A **push** sends your saved changes to the shared copy of the code.
- It has one job. The job runs on an Ubuntu Linux machine.
- The job does three steps, one after the other.

Now the words.

| Word | Meaning | In the example |
|---|---|---|
| Pipeline | The whole automatic process, from start to end | "Shop tests" |
| Job | A group of steps that run on one machine | `test` |
| Step | One small action, such as one command | `npm ci` |
| Runner | The machine that does the work | `ubuntu-latest` |
| Artifact | A file the pipeline keeps after it ends | the `report` folder |

If a step fails, the job stops and is marked as failed. The step that fails is the first place to look.

> **Common mistake:** thinking that the runner is your own computer. It is a fresh machine. It does not have your files, your logins or your settings.

In plain English: a pipeline has jobs, a job has steps, a runner runs them, and an artifact is what is kept.

{{check:s16-ci-concepts-quiz:q2}}

## Concept 3: Git branch and pull-request flow

Pipelines are tied to Git. Here is a normal day.

1. You make a **branch**. A branch is your own line of work, away from the main code.
2. You save your work with commits and push the branch.
3. You open a **pull request** (PR). A PR is a request: "Please add my branch to the main code."
4. The pipeline runs on your PR.
5. A teammate reviews your change.
6. If the checks pass and the review is good, the team **merges** the PR. Merging joins your branch into the main branch.

```diagram
 main     ----o------------------------o---->
               \                      /
 my-branch      o---o---o  (PR + checks + review)
```

The main branch stays safe. Only changes that passed the checks arrive there.

> **Common mistake:** pushing straight to `main`. Many teams block this on purpose. Always use a branch and a PR.

In plain English: a branch is your safe copy, and a PR is how you ask to join it to the main code.

{{check:s16-ci-concepts-quiz:q3}}

## Concept 4: pipeline triggers

A **trigger** is the event that starts a pipeline. Here are the common ones, in GitHub Actions words.

```diagram
 on:
   push:
     branches: [main]       <- when code arrives on main
   pull_request:            <- when a PR is opened or updated
   schedule:
     - cron: '0 2 * * *'    <- every day at 02:00
   workflow_dispatch:       <- when a person presses a button
```

The `cron` line has five fields: minute, hour, day of month, month, day of week. `0 2 * * *` means minute 0, hour 2, every day. A `*` means "every". GitHub reads this time as UTC.

| Trigger | When it is useful |
|---|---|
| Push | Check each change that lands on a branch |
| Pull request | Check a change before anyone merges it |
| Schedule | Run long checks at night, when nobody waits |
| Manual button | Run a check on demand, for example before a release |

In plain English: a trigger is the "when" of a pipeline.

{{check:s16-ci-concepts-quiz:q4}}

## Concept 5: smoke, regression and nightly runs

Not every test must run every time. A pipeline has a time budget.

- A **smoke** run is a small set of the most important tests. Example: can a user log in and see the products? It takes a few minutes. It answers: "Is the app alive?"
- A **regression** run is the large set. It checks that old features still work. It can take an hour.
- A **nightly** run is a big run that starts on a schedule, at night. Teams use it for the slow tests.

```diagram
 Pull request  -->  smoke tests      (about 5 minutes)
 Merge to main -->  more tests       (about 20 minutes)
 Every night   -->  full regression  (about 1 hour)
```

In Playwright you often pick the smoke set with a tag, for example `npx playwright test --grep @smoke`. You met tags in Stage 10.

In plain English: run a few tests fast on every change, and run all tests when there is time.

{{check:s16-ci-concepts-quiz:q5}}

## Concept 6: pull request quality gates

A **quality gate** is a rule that a PR must pass before it can be merged. If the gate is closed, the merge button stays off.

Common gates:

- The build passes.
- The smoke tests pass.
- The linter finds no errors. A **linter** is a tool that checks code style and simple mistakes.
- At least one teammate approved the review.
- No new secret (such as a password) is in the code.

Example: your PR changes a login test. The smoke tests fail on a different test. The gate stays closed. You must fix the problem, or show that it is not yours, before the merge.

> **Common mistake:** adding a retry or skipping a test only to make the gate green. A green gate must mean the app is healthy. Fix the cause.

In plain English: a gate is a rule that protects the main branch.

{{check:s16-ci-concepts-quiz:q6}}

## Concept 7: the safety rule

Pipelines often hold powerful things: passwords, access to servers, and the power to release software. A small change can stop a whole team.

So follow this rule, always:

> **Never connect to or change a organization pipeline without written permission.** This includes its settings, its secrets, its triggers and its runners. Ask the owner first, and keep the answer in writing.

What you may do on your own: read a pipeline file in a project you were given access to, and learn from it. What you may not do: press a run button, edit a pipeline, or copy a secret out, unless the owner agreed in writing.

This academy follows the same rule. It never connects to any real pipeline.

In plain English: look and learn freely. Do not touch a organization pipeline until someone in charge says yes in writing.

## Check yourself

Now answer this question. Then do the quiz. It uses short pipeline examples and teamwork scenarios.

{{check:s16-ci-concepts-quiz:q7}}

> **Interview connection:** "What is CI/CD and what is your part in it?" A strong answer: "A robot builds and tests every change. I write reliable tests, tag a small smoke set for pull requests, and run the full regression at night. I help read failures and keep the gate trustworthy. I never change a organization pipeline without permission."

## What you just unlocked

You know the pipeline words, the branch and PR flow, triggers, test sets and gates. Next you meet Jenkins, Azure DevOps, Docker and Linux commands.
