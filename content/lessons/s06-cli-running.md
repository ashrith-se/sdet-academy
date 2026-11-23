> **Mission:** By the end you can write the command that runs one test, one file or one folder. You can also filter by title and choose a browser.

**Time:** about 15 minutes. **Needs:** `s06-first-test` and the terminal lessons from Stage 0.

**Practised with command puzzles.** The academy never gives you a real terminal. So you write each command as text, and a check reads it. Every command in this lesson is a real Playwright 1.63 command.

## Hook

Jo changed one line in the cart test. Jo runs all 300 tests and waits eight minutes. Then Jo learns that one short command would have run only the cart test in four seconds.

Choosing what to run is a skill that saves hours.

## Code you will see

| You will see | It means |
|---|---|
| `npx playwright test` | the command that runs tests |
| `tests/cart.spec.js` | a file path: the file to run |
| `--headed` | an option: a word that starts with two dashes |
| `-g login` | a short option with a value |
| `'text'` | text, always in quotes |

## Concept 1: run everything, a folder, a file

The basic command runs every test:

```text
npx playwright test
```

Add a path at the end to run less:

```text
npx playwright test tests/cart            # a folder
npx playwright test tests/login.spec.js   # one file
npx playwright test login cart            # files whose path contains login or cart
```

Each word after `test` is a filter on the file path. You can also add a line number to run one test:

```text
npx playwright test tests/login.spec.js:12
```

Expected output of a small run:

```text
Running 2 tests using 1 worker
  ok  1 [chromium] > login.spec.js:4:5 > login works (1.2s)
  ok  2 [chromium] > login.spec.js:12:5 > wrong password shows an error (0.9s)
  2 passed (3.1s)
```

In plain English: put the file or folder name at the end of the command to run only that part.

{{check:s06-cli-running-quiz:q1}}

{{check:s06-cli-running-quiz:q2}}

{{exercise:s06-cli-running-one}}

## Concept 2: filter by title, see the browser, choose a browser

Three options you will use every week:

| Option | What it does |
|---|---|
| `-g checkout` (same as `--grep checkout`) | runs only tests with `checkout` in the full title |
| `--headed` | shows the browser window |
| `--project=firefox` | runs only the project named `firefox` |

**Headless** means "no visible window". It is the default. It is faster, and it is how CI (the server that runs tests on every change) works. Use `--headed` when you want to watch.

A **project** is a named setup in the config. Often you have one project for each browser. `--project` picks one.

Two more helpful options:

- `--list` shows which tests would run, but does not run them.
- `--workers=1` runs one test at a time.

> **Common mistake:** typing `--headless`. This option does not exist. Headless is already the default.

In plain English: filter by title with `-g`, watch with `--headed`, and pick a browser with `--project`.

{{check:s06-cli-running-quiz:q3}}

{{check:s06-cli-running-quiz:q4}}

{{check:s06-cli-running-quiz:q5}}

## Debug mission

A teammate typed a command with an option that does not exist. Read the error and repair the command.

{{exercise:s06-cli-running-debug}}

## Concept 3: the cheat sheet

Keep this table close.

| I want to ... | Command |
|---|---|
| run everything | `npx playwright test` |
| run one file | `npx playwright test tests/login.spec.js` |
| run one folder | `npx playwright test tests/cart` |
| run one test by line | `npx playwright test tests/login.spec.js:12` |
| run tests by title | `npx playwright test -g "wrong password"` |
| watch the browser | `npx playwright test --headed` |
| use one browser | `npx playwright test --project=firefox` |
| list without running | `npx playwright test --list` |
| run only last time's failures | `npx playwright test --last-failed` |

In plain English: the path chooses the files, `-g` chooses by title, and `--project` chooses the browser.

{{check:s06-cli-running-quiz:q6}}

## Mini boss

Write four commands from the cheat sheet. Each one must start with `npx playwright test`.

{{exercise:s06-cli-running-boss}}

> **Interview connection:** "How do you run one test while you fix it?" A good answer: name the file, add the line number or use `-g` with part of the title, and use `--headed` or `--debug` to watch. Add that you run the full suite before you push.

## What you just unlocked

You can build commands for exactly the tests you need. Next you will read the output and use the debugging tools.
