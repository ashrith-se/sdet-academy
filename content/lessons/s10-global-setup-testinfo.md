> **Mission:** By the end you can split a suite over several machines, name the right setup option, read facts about a running test, and read an exit code.

**Time:** about 20 minutes. **Needs:** `s10-parallel-retries-timeouts`.

## Hook

Your suite now takes 40 minutes, even with workers. Your computer has no more cores. But your team has three build machines. How do you use all three at once?

## Code you will see

| You see | It means |
|---|---|
| `--shard=2/3` | run part 2 out of 3 parts |
| `globalSetup: './global-setup.js'` | a file that runs once before all tests |
| `testInfo.title` | the title of the test that is running |
| `process.exit` code `0` | a program tells the shell that all went well |

## Concept 1: sharding splits a suite over machines

Workers share the load on one machine. **Sharding** shares the load over several machines. Each machine runs one part of the suite:

```diagram
 machine A: npx playwright test --shard=1/3
 machine B: npx playwright test --shard=2/3
 machine C: npx playwright test --shard=3/3
                |
        three reports -> merged into one
```

The shard flag has the form `current/total`. The count starts at 1. Every test lands in exactly one shard. Each machine makes a report, and Playwright can merge them later. The command for merging is `npx playwright merge-reports`.

The academy has one machine. So you write the command here, and you do not run it.

> **Analogy:** a pile of homework split between three friends. Each friend does a third.

In plain English: workers share work on one machine. Shards share work over many machines.

{{check:s10-global-setup-testinfo-quiz:q1}}

## Concept 2: global setup and teardown

Some jobs must happen once: start a database, create a test user, clean old data. Playwright has two config settings for this:

```js
export default defineConfig({
  globalSetup: './global-setup.js',
  globalTeardown: './global-teardown.js',
});
```

The value is the **path of a file**, written as text. That file exports one function. Playwright runs it once before the first test, and the teardown file once after the last test.

There is a newer way: a **setup project**, which you saw in the last lesson. It shows in reports and traces, and it can use fixtures like `page`. Many teams prefer it. Use global setup for simple jobs that need no browser.

> **Common mistake:** writing the function in the config instead of the file path. Playwright wants the path. Your debug mission is this mistake.

In plain English: `globalSetup` is the path of a file that runs once, before everything.

{{check:s10-global-setup-testinfo-quiz:q2}}

{{exercise:s10-global-setup-testinfo-global-debug}}

## Concept 3: TestInfo tells a test about itself

Every test can take a second value after the fixtures. It is named `testInfo` by habit. It holds facts about the running test:

| Property | What it gives you |
|---|---|
| `testInfo.title` | the test title |
| `testInfo.retry` | the attempt number. The first attempt is 0 |
| `testInfo.workerIndex` | which worker runs this test |
| `testInfo.tags` | the tags of the test |
| `testInfo.outputPath('a.txt')` | a safe file path for this test's own files |
| `testInfo.attach(name, options)` | saves extra data in the report |

Example:

```js
test('login shows a welcome message', async ({ page }, testInfo) => {
  // ...
  await testInfo.attach('welcome-text', { body: 'Welcome', contentType: 'text/plain' });
});
```

Use attachments for facts that help when a test fails, such as the user name or the data the test made.

In plain English: `testInfo` is the test's own name tag and notebook.

{{check:s10-global-setup-testinfo-quiz:q3}}

{{exercise:s10-global-setup-testinfo-attach}}

## Concept 4: output and exit codes

A **reporter** decides how the results look. `list` prints one line per test. `line` prints one changing line. `dot` prints one dot per test. `html` makes a web page. You choose one with `reporter` in the config or `--reporter` on the command.

When the run ends, Playwright sets an **exit code**. It is a number that the shell and the build server read:

```diagram
 all tests passed                 -> exit code 0
 a test failed                    -> exit code 1
 a test was flaky but passed      -> exit code 0
 no tests were found              -> exit code 1
```

The build server only reads this number. It decides "green" or "red" from it. So a run with flaky tests can still be green. Read the flaky list too.

In plain English: exit code 0 means success, and anything else means the build is red.

{{check:s10-global-setup-testinfo-quiz:q4}}

## Mini boss

Write the command for machine 2 of 3 on the build server.

{{exercise:s10-global-setup-testinfo-ci-command}}

## Check yourself

Finish the quiz for this lesson.

> **Interview connection:** "How do you make a 40-minute suite faster?" A good answer lists workers, `fullyParallel`, and sharding over machines. It also says to remove slow, repeated setup with fixtures and setup projects. Add that you would first check the tests are independent.

## What you just unlocked

You can plan a suite across machines, set up global jobs, read `testInfo` and read exit codes. The next stage teaches fixtures, which replace most hooks.
