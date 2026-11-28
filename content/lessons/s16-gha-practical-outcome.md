> **Mission:** By the end you can write and review a full Playwright workflow, and explain how you would run it on your own repository.

**Time:** about 20 minutes. **Needs:** `s16-gha-workflow-basics`.

## Hook

You joined a team. Your lead says: "Add a pipeline for the Playwright tests by Friday." You have never written one. You know the parts: checkout, Node, packages, browser, tests, report. Now you put them together and read the result like a reviewer.

**Honest note:** the academy does not run this pipeline. It reads your YAML and checks its structure. The real run happens only when you copy the file to your own GitHub repository later. This lesson does not teach you to connect to a organization pipeline. See the rule at the end.

## Code you will see

| You will see | It means |
|---|---|
| `\${{ ... }}` | an expression. The backslash is only for JavaScript, not part of the YAML |
| `cache: npm` | save the downloaded npm packages for the next run |
| `timeout-minutes: 15` | stop the job after 15 minutes |
| `workflow: string` | in the TypeScript file, a note that the value is text |

## Concept 1: the full sample pipeline

Here is the full workflow for the practice project. Read it from top to bottom.

```diagram
 name: Practice app tests
 on:
   push:
     branches: [main]
   pull_request:
 jobs:
   e2e:
     runs-on: ubuntu-latest
     timeout-minutes: 15
     steps:
       - uses: actions/checkout@v4
       - uses: actions/setup-node@v4
         with:
           node-version: 24
           cache: npm
       - run: npm ci
       - run: npx playwright install --with-deps chromium
       - run: npx playwright test
       - uses: actions/upload-artifact@v4
         if: ${{ !cancelled() }}
         with:
           name: playwright-report
           path: playwright-report/
```

The Node version 24 is the version this course uses. A real team picks the version it runs. A matrix may test several versions on purpose, as the scale lesson shows.

What each part does:

| Part | Why it is there |
|---|---|
| `on` push and pull_request | tests run when code lands and before it is merged |
| `timeout-minutes: 15` | a stuck run stops, so it does not use a runner for hours |
| `cache: npm` | the packages that `npm ci` downloads are saved for the next run |
| `npm ci` | the exact packages from the lockfile |
| `playwright install --with-deps chromium` | the browser, only in an approved CI environment |
| `npx playwright test` | a failing test gives a non-zero exit code, so the job fails |
| upload with `!cancelled()` | the report is saved after a pass and after a failure |

Caching, running on many machines, retries and secrets get their own lessons next. This one only shows `cache: npm`, so the pipeline is complete.

In plain English: a good pipeline gets the code, installs exactly, runs the tests, and always saves the report.

{{check:s16-gha-practical-outcome-quiz:q1}}

## Concept 2: review a workflow like a lead

Reading a workflow is a skill. Use this checklist. Ask each question about the file.

1. **When does it run?** Is `pull_request` there? Tests should run before a merge.
2. **Is the code downloaded first?** `actions/checkout` is the first step.
3. **Are installs exact?** `npm ci`, not `npm install`.
4. **Can a failed test fail the job?** Look for `|| true`, `; exit 0` and `continue-on-error`.
5. **Is the report saved when tests fail?** Look at the `if:` on the upload step.
6. **Are secrets references?** Look for typed passwords or tokens.
7. **Does it stop when stuck?** A `timeout-minutes` line.
8. **Are the action versions current?** Open each action page on GitHub and check the newest version. Old versions can stop working.

> **Common mistake:** reviewing only the test command. A pipeline can run the right command and still hide the result, lose the report, or leak a secret.

In plain English: ask the same eight questions every time you read a workflow.

{{check:s16-gha-practical-outcome-quiz:q2}}

## Concept 3: how you will run it for real

To run this workflow on your own computer's GitHub account, later:

1. Create a new repository on GitHub with your own synthetic practice project. Do not use a organization repository.
2. Put the file at `.github/workflows/playwright.yml`.
3. Push to the `main` branch.
4. Open the **Actions** tab in the repository. You see the run and each step, with its log.
5. When the run ends, download the `playwright-report` artifact from the run page and open `index.html`.

Expected result: a green tick when tests pass. A red cross when one fails, with the report to download.

The academy cannot do these steps for you. It has no GitHub connection and runs no pipeline. What the academy checks is that your YAML has the right structure: the keys, the order and the safe choices.

**The rule:** never connect to a organization pipeline, and never change one, without clear permission. A pipeline can deploy code, use secrets and cost money. Ask the owner first. Use your own practice repository to learn.

In plain English: learn on your own repository. Ask before you touch a organization pipeline.

{{check:s16-gha-practical-outcome-quiz:q3}}

## Debug mission

A teammate asks for a review. Their pipeline works but is slow, and it may use untested package versions. Find both problems.

{{exercise:s16-gha-practical-outcome-review-debug}}

## Boss challenge

Finish the full sample pipeline. The first step is done. Add the five others.

{{exercise:s16-gha-practical-outcome-boss}}

## Check yourself

{{check:s16-gha-practical-outcome-quiz:q4}}

Finish the quiz at the end of the page.

> **Interview connection:** "Walk me through a Playwright pipeline you would write." A good answer lists the steps. Trigger on push and pull request. Checkout. Set up Node with a cache. Run `npm ci`. Install browsers. Run tests so a failure fails the job. Upload the report even after a failure. Use secrets only by reference, and add a timeout.

> **Interview connection:** "You find a pipeline that is always green. What do you check?" A good answer: look for `|| true`, `continue-on-error` and a test command that is not really run; confirm the exit code is not hidden.

## What you just unlocked / next

You can write and review a full Playwright workflow and explain how to run it on your own repository. Next: caching, running on many machines, and handling flaky tests in the following lessons of this stage.
