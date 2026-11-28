> **Mission:** By the end you can turn on traces, screenshots and video, read a real trace, and use it to say why a test failed.

**Time:** about 20 minutes. **Needs:** `s14-inspector-codegen`.

## Hook

A test failed last night on the build server. Nobody watched it. In the morning the only thing you have is a red line in a report.

A **trace** is a recording of a test run. It keeps every action, a picture of the page before and after each action, the console messages and the network calls. You can replay a failure that you never saw.

**Honest note:** the Trace Viewer is a window that opens on your own computer. The academy cannot open it. So here you read real trace output as text. The text was printed by `npx playwright trace`, a command that prints a trace in the terminal. It comes from real runs on the practice app. Some columns were removed to make it short.

## Code you will see

| You will see | It means |
|---|---|
| `'retain-on-failure'` | a setting value, written as text |
| `{ trace: 'off' }` | an object: a name and its value |
| `answers.failedStep` | one value inside an object |
| `// 👉 YOUR TURN` | the one place you change |

## Concept 1: what a trace is and how to turn it on

You do not run a test twice to get a trace. You turn the recording on in `playwright.config`.

```diagram
 use: {
   trace: 'retain-on-failure',      <- record every run, keep failed ones
   screenshot: 'only-on-failure',   <- one picture at the moment of failure
   video: 'retain-on-failure',      <- a movie of failed runs
 }
```

The most common trace values:

| Value | What it does |
|---|---|
| `'off'` | no trace |
| `'on'` | record and keep every run (big files) |
| `'retain-on-failure'` | record every run, keep only failed runs |
| `'on-first-retry'` | record only when a test runs a second time |

A trace is saved as a `.zip` file. You open it with `npx playwright show-trace path/to/trace.zip`. A trace file from a build server can also be opened on your computer. Download it from the pipeline artefacts. Then run the same command.

The Trace Viewer shows a list of actions on the left. Click one and you see the page before and after it. Tabs show the call details, console, network, source and errors.

> **Analogy:** a trace is a flight recorder. After the crash you can replay every step.

In plain English: turn on `trace`, then open the zip when a test fails.

{{check:s14-trace-screenshots-quiz:q1}}

{{exercise:s14-trace-screenshots-config}}

> **Common mistake:** setting `trace: 'on'` for a big suite. The files grow fast. `retain-on-failure` or `on-first-retry` is enough for most teams.

## Concept 2: read a trace in the terminal

You do not need the window to read a trace. These commands print parts of a trace as text.

```diagram
  npx playwright trace open path/to/trace.zip    <- unpack it first
  npx playwright trace actions     <- every step, with its time
  npx playwright trace console     <- messages the page printed
  npx playwright trace requests    <- every network call and status
  npx playwright trace errors      <- the error with its stack
```

Here is a real excerpt from the practice report page. The report API was broken on purpose and answered with status 500.

```diagram
 # Action
  8. Navigate  /report.html
  9. Click     getByRole('button', { name: 'Load report' })
 10. Expect "toBeVisible"  getByRole('table', { name: 'Sales table' })  5.0s  FAILED

 console:  error  Report request failed with status 500   report.js:8

 requests:  1. GET 200 report.html     4. GET 500 report
```

How to read it:

1. Step 10 failed. Step 9 worked, so the button was found.
2. The console shows an error with status 500.
3. The request named `report` came back with status 500.

The check failed because the table never appeared. The table never appeared because the server failed. The test did nothing wrong.

Failed tests in Playwright 1.63 also save an **error context** file. It is a text snapshot of the page at the moment of failure. In this run it contained `alert: Could not load the report`.

In plain English: find the failed step, then ask what the console and network say.

{{check:s14-trace-screenshots-quiz:q2}}

## Debug mission

A teammate says the button was not found. Use the trace to find out what really happened.

{{exercise:s14-trace-screenshots-read-debug}}

Root cause: the click in step 9 worked, so the button existed. The request `report` returned status 500. This is a product defect (the server), not a test defect.

## Concept 3: screenshots, video and attachments

A trace is the most complete evidence. Three other kinds of evidence are smaller.

| Evidence | Setting | Good for |
|---|---|---|
| Screenshot | `screenshot: 'only-on-failure'` | a quick look at what the page showed |
| Video | `video: 'retain-on-failure'` | seeing what happened over time |
| Attachment | `testInfo.attach(...)` | adding your own file or text to the report |

You can also take a picture yourself: `await page.screenshot({ path: 'cart.png' })`.

An **attachment** is a file or text that you add to one test result. It shows up in the HTML report. You learn how to add one in the next lesson.

### Video in more detail

A video is a recording of the browser page. Turn it on in the config:

```js
export default defineConfig({
  use: { video: 'retain-on-failure' },
});
```

These are the values of `video`:

| Value | What it does |
|---|---|
| `'off'` | no video (the default) |
| `'on'` | record and keep a video of every test |
| `'retain-on-failure'` | record every test, keep only the videos of failed tests |
| `'on-first-retry'` | record only when a test runs again after a failure |

Playwright 1.63 knows more values, for example `'on-all-retries'`. You can also give an object with a size, such as `{ mode: 'on', size: { width: 640, height: 480 } }`.

**Where the files go.** Each test gets a folder inside `outputDir`. The default is `test-results`. The video is a file called `video.webm` in that folder. We ran two tests with `video: 'on'`, and each test folder held one `video.webm`.

**What it costs.** A video grows with the length of the test and with how much changes on the page. Our two short tests on tiny pages made files of about 3 KB and 7 KB. A long test on a busy page makes a much bigger file. So `'on'` for a big suite fills the disk quickly. `'retain-on-failure'` keeps only the videos that you need. A video also makes each test a little slower, because the browser must record it.

> **Common mistake:** setting `video: 'on'` in CI for thousands of tests. You pay for the disk, and nobody watches 99 passed videos.

In plain English: screenshots and video are small clues. A trace holds all the clues. For video, keep only failures.

{{check:s14-trace-screenshots-quiz:q3}}

{{check:s14-trace-screenshots-quiz:q6}}

## Concept 4: from evidence to a diagnosis

Use the same order every time.

```diagram
 1. Read the message          -> what kind of failure?
 2. Find the failed step      -> which action? (trace actions)
 3. Read console and requests -> did the page or server fail?
 4. Look at the snapshot      -> what did the user see?
 5. Decide                    -> product, test or environment?
```

Be careful with step 5. Two failures can have the same message and different causes.

Here is a second run of the same test. The message is the same: `element(s) not found`. But the trace shows:

```diagram
 console:   No console entries
 requests:  4. GET ERR report     (no status: it never finished)
 snapshot:  progressbar "Loading"  <- the spinner was still shown
```

This time there is no error. The server was only slow. It took 6 seconds. The check gave up after 5 seconds.

Do not fix this by setting a huge timeout. First measure how long the response takes. Then ask what the requirement says. Is 6 seconds acceptable?

In plain English: the same message can hide different causes. The other evidence decides.

{{check:s14-trace-screenshots-quiz:q4}}

## Boss challenge

Read the evidence of the slow run and choose the cause and the next step.

{{exercise:s14-trace-screenshots-slow-boss}}

## Check yourself

{{check:s14-trace-screenshots-quiz:q5}}

> **Interview connection:** "How do you debug a test that fails only in CI?" A strong answer: "I turn on traces for failures, such as retain-on-failure or on-first-retry. I download the trace and open it. I look at the failed action, the console, the network calls and the page snapshot. Then I say if the product, the test or the environment is the cause."

## What you just unlocked

You can read a trace and name the difference between a server error and a slow response. Next you learn how to catch console messages and failed requests inside your own test code.
