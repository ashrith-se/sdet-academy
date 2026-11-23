> **Mission:** By the end you can choose reporters for a run, read the JSON and JUnit files they write, and explain the states a test result can have.

**Time:** about 20 minutes. **Needs:** `s14-flaky-diagnosis`.

## Hook

A test run ends. Twenty people want to know what happened, and each one wants it in a different shape. A developer wants a list in the terminal. The build server wants a file it can read. The manager wants a web page.

A **reporter** is the part of Playwright that writes the results of a run. You can use several reporters at the same time. In this lesson you set them up and read what they write.

**Honest note:** the academy runs each exercise with its own fixed reporter. So you cannot start a real HTML report here. You read real JSON and JUnit text, and you check the setting as a list. Run the real commands later on your own computer.

## Code you will see

| You will see | It means |
|---|---|
| `['json', { outputFile: 'results/report.json' }]` | the reporter name, then its options |
| `['list']` | a reporter with no options |
| `report.suites` | a list of groups of tests inside the report |
| `last.status` | the word that tells how the last try ended |

## Concept 1: the built-in reporters

Playwright ships with several reporters. They fall into two groups.

| Group | Reporter | What it gives you |
|---|---|---|
| Terminal | `list` | one line for each test, as it finishes |
| | `line` | a single line that updates, short for big suites |
| | `dot` | one dot for each test (default on a build server) |
| | `github` | notes that GitHub shows next to the code |
| Files | `html` | a web page you can open and click through |
| | `json` | one JSON file with every detail |
| | `junit` | an XML file that build servers understand |
| | `blob` | a raw file used to merge reports from many machines |
| | `null` | no output at all |

You choose reporters in `playwright.config`, or on the command line.

```diagram
 // playwright.config
 reporter: [
   ['list'],
   ['json',  { outputFile: 'results/report.json' }],
   ['junit', { outputFile: 'results/junit.xml' }],
   ['html',  { open: 'never' }],
 ],

 // or, for one run:
 npx playwright test --reporter=json
 npx playwright show-report        <- opens the HTML report
```

Use `open: 'never'` for the HTML reporter on a build server. The default `on-failure` tries to open a browser. Nobody is there to look.

In plain English: pick one reporter for people, and one for machines.

{{check:s15-reporters-quiz:q1}}

{{exercise:s15-reporters-config-quickwin}}

## Concept 2: read the JSON and JUnit files

Here is a real JSON report from a run with two tests. It is shortened. Only the parts you need are shown.

```diagram
 {
   "stats": { "expected": 0, "unexpected": 2, "flaky": 0, "skipped": 0 },
   "suites": [ { "title": "b.spec.mjs", "specs": [
       { "title": "wrong error text", "ok": false,
         "tests": [ { "status": "unexpected",
            "results": [ { "status": "failed", "retry": 0, "duration": 7110,
                           "attachments": [ { "name": "screenshot" },
                                            { "name": "trace" } ] } ] } ] } ] } ]
 }
```

Two kinds of status appear.

- A **test** has `status`: `expected` (as planned, so it passed), `unexpected` (it failed), `flaky` or `skipped`.
- Each **try** is in `results`. A try has its own status: `passed`, `failed`, `timedOut`, `skipped` or `interrupted`.

A test with three tries has three items in `results`. Read the **last** one to see how the test ended. Read the earlier ones to find flakiness.

Here is the same kind of run in JUnit XML:

```diagram
 <testsuites tests="2" failures="2" time="25.2">
  <testsuite name="b.spec.mjs" tests="2" failures="2">
   <testcase name="wrong error text" time="7.11">
     <failure message="expect(locator).toHaveText(expected) failed">
       ...Expected: "Invalid email or password"
          Received: "Something went wrong"...
     </failure>
   </testcase>
```

Every `<testcase>` is one test. A `<failure>` inside it means it failed. A `<skipped/>` means it did not run. The numbers in the first line are totals.

In plain English: JSON holds every detail for programs. JUnit holds the main facts in a shape build servers know.

{{check:s15-reporters-quiz:q2}}

## Debug mission

A helper counts test results from a JSON report. One timed-out test was counted as passed.

{{exercise:s15-reporters-read-json-debug}}

Root cause: the list of bad states held only `failed`. A try that ran out of time has the status `timedOut`. It is a failure, so the helper must include it. Leaving it out made a failing run look healthy.

## Concept 3: result states, screenshots, traces and logs

A test result holds more than pass or fail.

| Part of a result | Where it appears |
|---|---|
| Status of each try | JSON `results[].status`, JUnit `<failure>` and `<skipped/>` |
| Error message and stack | JSON `error`, JUnit `<failure>` text |
| Screenshot, trace, video | JSON `attachments` (name, type and file path) |
| Console output of the test | JSON `stdout` and `stderr`, JUnit `<system-out>` |
| Your own attachments | the same `attachments` list |

The HTML report shows all of this as a page. Click a failed test and you see the error, the screenshot and a link to the trace.

Not every state is a failure. `skipped` means the test did not run. A test marked with `test.skip` or `test.fixme` is skipped on purpose. A report should say how many tests are skipped. A growing number of skipped tests is a warning.

> **Common mistake:** reading only the percentage of passed tests. A test that did not run is not a passed test. Read the skipped and flaky counts too.

In plain English: a result is a small package of status, error and evidence.

{{check:s15-reporters-quiz:q3}}

## Concept 4: custom reporters and Allure

A **custom reporter** is a small file you write when the built-in ones are not enough. It is a class with functions that Playwright calls at certain moments.

```diagram
 class MyReporter {
   onBegin(config, suite)   { ...the run starts... }
   onTestEnd(test, result)  { ...one test finished: save a line... }
   onEnd(result)            { ...the run is done: send a summary... }
 }
 // used in the config:   reporter: [['./my-reporter.ts']]
```

Teams write custom reporters to send a short summary to a chat or to write a file in their own format.

**Allure** is a popular third-party reporting tool with rich pages. It needs an extra package and often a separate server. This academy does not install it and does not need it. Treat it as a concept: the built-in HTML, JSON and JUnit reporters are enough for learning. Ask for approval before you add any package at work.

In plain English: custom reporters turn results into the shape your team needs.

## Boss challenge

Read a JUnit report and write down six facts.

{{exercise:s15-reporters-junit-boss}}

## Check yourself

{{check:s15-reporters-quiz:q4}}

> **Interview connection:** "Which reporters do you use?" A strong answer: "List for people in the terminal. HTML for a rich view with screenshots and traces. JUnit or JSON for the build server and for tools. On a build server I set the HTML report to never open." Add that you read skipped and flaky counts, not only passed.

## What you just unlocked

You can set up reporters and read the files they write. Next you learn what the numbers can and cannot tell you.
