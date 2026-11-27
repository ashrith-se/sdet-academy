> **Mission:** By the end you can read a GitHub Actions workflow file, explain what each step does, and fix a workflow that hides test failures.

**Time:** about 20 minutes. **Needs:** `s16-yaml-basics` and `s15-reporters`.

## Hook

A pipeline shows a green tick. Three tests failed inside it. Nobody read the log. The bug went to the users. The cause was two small words in the workflow file: `|| true`.

In this lesson you learn what a workflow file holds, so you can read one and find a problem like this.

**Honest note:** the academy never runs a pipeline. You edit the YAML text. The academy parses it and checks its structure. You can use the same file on your own GitHub repository later.

## Code you will see

| You will see | It means |
|---|---|
| `export const workflow = ...` | the YAML text, given a name so the checker can read it |
| `\${{ ... }}` | an expression. The backslash is only for JavaScript. It is not part of the YAML |
| `# 👉 YOUR TURN` | a YAML comment that shows the spot to change |
| `workflow: string` | in the TypeScript file, a note that the value is text |

## Concept 1: the shape of a workflow

**GitHub Actions** is the pipeline tool inside GitHub. A **workflow** is one YAML file in your repository, in the folder `.github/workflows/`. Here is a small one.

```diagram
 name: Playwright tests          <- a name people see in the list
 on:                             <- WHEN it starts
   push:
     branches: [main]
   pull_request:
 jobs:                           <- WHAT it does
   test:                         <- a job called "test"
     runs-on: ubuntu-latest      <- the kind of machine (runner)
     steps:                      <- a list, run top to bottom
       - uses: actions/checkout@v4
       - run: npm ci
```

Now the names.

- `on` says when the workflow starts. Here: when someone pushes to `main`, and when someone opens or updates a pull request.
- A **job** is a group of steps that run on one machine.
- `runs-on` names the machine, called a **runner**. `ubuntu-latest` is a Linux machine that GitHub gives you.
- A **step** is one action in the list. It has either `uses` or `run`.

`uses` runs a ready-made **action**, made by someone else. `run` runs a command, like a command you type in a terminal.

Steps run in order. If one step fails, the next steps are skipped by default. The job fails.

> **Analogy:** a workflow is a recipe card. `on` says when to cook. A job is one cook in one kitchen. Steps are the lines of the recipe, in order.

The YAML parser reads the key `on` as the text `on`. Some older tools read it as `true`. The check here uses a parser that keeps it as text.

In plain English: `on` is when, `jobs` is what, and `steps` is how, in order.

{{check:s16-gha-workflow-basics-quiz:q1}}

## Concept 2: checkout, Node and packages

A new runner is an empty machine. It has no code. So the first steps prepare it.

```diagram
 steps:
   - uses: actions/checkout@v4      1. copy my repository onto the runner
   - uses: actions/setup-node@v4    2. install Node.js
     with:
       node-version: 24
   - run: npm ci                    3. install the packages
```

`actions/checkout` copies your repository onto the runner. `actions/setup-node` installs the Node.js version you ask for. `with:` gives settings to the action.

`@v4` is the version of the action. Versions change over time. Always check the current version number on the page of each action, on GitHub. This course uses `v4`.

`npm ci` installs the packages. It reads `package-lock.json`, the **lockfile**. The lockfile lists the exact version of every package. `npm ci` installs exactly those versions. It stops with an error if the lockfile and `package.json` do not match. So two runs use the same packages.

`npm install` can change the lockfile. Use `npm ci` in a pipeline.

> **Common mistake:** forgetting the checkout step. Then `npm ci` says it cannot find `package.json`. The runner has no code yet.

{{exercise:s16-gha-workflow-basics-checkout}}

In plain English: first get the code, then Node, then the exact packages.

{{check:s16-gha-workflow-basics-quiz:q2}}

## Concept 3: browsers and running the tests

Playwright needs a browser. A new runner has none. So add a step:

```diagram
   - run: npx playwright install --with-deps chromium
   - run: npx playwright test
```

`npx playwright install chromium` downloads the chromium browser. The flag `--with-deps` also installs the system packages that the browser needs on Linux. You can read all flags with `npx playwright install --help`.

**Important:** install browsers only in an approved CI environment, such as a runner in your own GitHub repository. Never run this on the managed computer. The laptop rules do not allow it, and the academy already has its browsers.

Then `npx playwright test` runs the tests. It ends with an **exit code**, a number that tells how the command ended. Exit code 0 means success. When a test fails, Playwright ends with a non-zero code. GitHub sees the non-zero code and marks the step as failed. The job fails, and the red cross shows on the pull request.

That is the whole safety net. Now look at this line:

```diagram
   - run: npx playwright test || true
```

`|| true` means: if the command fails, run `true`, which always succeeds. The step ends with 0 even when tests fail. The pipeline is always green. That is a pipeline that does not protect you.

> **Common mistake:** adding `|| true` or `continue-on-error: true` to "stop the red build". The build is red because there is a problem. Fix the problem. Do not hide the exit code.

In plain English: a non-zero exit code is how a failed test becomes a red pipeline. Do not hide it.

{{check:s16-gha-workflow-basics-quiz:q3}}

## Concept 4: reports, artifacts and secrets

After a failed run, someone needs the HTML report. But the runner is deleted when the job ends. So you copy the report out. An **artifact** is a file or folder that a job saves, so people can download it after the job ends.

```diagram
   - uses: actions/upload-artifact@v4
     if: ${{ !cancelled() }}
     with:
       name: playwright-report
       path: playwright-report/
```

`playwright-report/` is the folder where Playwright writes its HTML report. `name` is the name of the download.

The `if:` line is important. By default, a step runs only if the earlier steps passed. But you need the report most when a test failed. `!cancelled()` means: run this step unless someone cancelled the run. It is true after a pass and after a failure. The words `${{ ... }}` mark an expression, a small check that GitHub works out.

In the exercise files, write the expression as `\${{ !cancelled() }}`, with a backslash. The backslash is only there because the YAML sits in a JavaScript text.

**Secrets** work as in the YAML lesson. A job that needs a password uses a reference, such as `env: API_TOKEN: ${{ secrets.API_TOKEN }}`. You set the real value in the repository settings, not in the file. Anything typed in the file is public to everyone who can read the repository.

Later lessons cover caching, running tests on many machines, retries and secrets in more depth. This lesson stays with the basic flow.

{{exercise:s16-gha-workflow-basics-never-fails-debug}}

Root cause: `|| true` made the test step always end with exit code 0, so the job could not fail. After you remove it, the job fails when a test fails, and the next steps are skipped. The upload step used the default condition, so the report was lost exactly when you needed it. `!cancelled()` fixes that.

In plain English: the report is saved by a step that also runs after a failure.

{{check:s16-gha-workflow-basics-quiz:q4}}

## Boss challenge

A workflow is almost complete. Find three problems and fix them.

{{exercise:s16-gha-workflow-basics-playwright-boss}}

## Check yourself

{{check:s16-gha-workflow-basics-quiz:q5}}

Finish the quiz at the end of the page.

> **Interview connection:** "How does a pipeline know a Playwright test failed?" A good answer: `npx playwright test` ends with a non-zero exit code when a test fails; the step fails; the job fails; nothing may hide the exit code.

> **Interview connection:** "Why `npm ci` and not `npm install` in a pipeline?" A good answer: `npm ci` installs exactly what the lockfile says and fails if the lockfile is out of date, so every run is the same.

## What you just unlocked / next

You can read a workflow top to bottom and explain each step. You can find a workflow that hides failures. Next, `s16-gha-practical-outcome` puts all parts together in one full sample pipeline.
