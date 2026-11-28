> **Mission:** By the end you can judge a framework for reuse, growth, ownership and visibility. You can find the weak signs in a supplied example. You can write an ownership list and a support rota.

**Time:** about 20 minutes. **Needs:** `s20-standards-governance` and `s20-framework-review`.

## Code you will see

| You see | It means |
|---|---|
| `{ owner, backup }` | an object with two names |
| `.includes(x)` | true when the list holds `x` |
| `run=R42 test=checkout` | a log line with named parts |
| `/tests/checkout/ @ana` | a CODEOWNERS line: a folder and its owner |

## Hook

At 02:00 a test fails. The log says `ERROR Timeout`. Nobody knows which test, which run or who should look. The test belongs to nobody. It stays red for three weeks.

Four small habits stop this: reuse, room to grow, clear owners and logs that can be read.

## Concept 1: reusability and maintainability

**Reusability** means one step lives in one place. **Maintainability** means the code is easy to change without breaking things.

A real count shows why it matters. A login step is copied into 40 tests. The login button changes its name. You must fix 40 places. At 2 minutes each, that is 80 minutes. If the step lives in one helper, you fix one place in 2 minutes.

```diagram
 COPIED:  test1 [login steps]  test2 [login steps] ... test40 [login steps]
 REUSED:  test1 --\
          test2 ---+--> login helper   (one change)
          test40 -/
```

Signs of low reuse: the same lines in many files, and a long "copy of" file name. Signs of good maintainability: small functions, clear names, and one place to change.

> **Analogy:** a recipe card. You write "make the sauce" and point to one card. You do not copy the sauce recipe into every dish.

In plain English: if you change the same thing in many places, move it to one place.

{{check:s20-standards-practice-quiz:q1}}

## Concept 2: framework scalability

A framework **scales** when it keeps working with 10 times more tests and 10 more people. Do the sum for time:

- 200 tests x 30 seconds = 6000 seconds = **100 minutes** in one line.
- Split into 4 equal parts on 4 machines: 100 / 4 = **25 minutes**.

But splitting only works when tests do not depend on each other. Three more signs decide if a framework scales:

| Good sign | Warning sign |
|---|---|
| each test makes its own data | all tests share one account |
| tests in small files, by area | one huge file for everything |
| any test can run alone, in any order | test B needs test A first |

> **Common mistake:** adding more machines to tests that share data. The tests then fail at random, because they change each other's data.

In plain English: private data and small files let a suite grow.

{{check:s20-standards-practice-quiz:q2}}

{{exercise:s20-standards-practice-scale-quickwin}}

## Concept 3: ownership and support

An **owner** looks after a folder of tests. The owner reviews changes, fixes flaky tests and answers questions. A **backup** takes over when the owner is away. A repository file called `CODEOWNERS` can list this:

```
/tests/checkout/   @ana
/tests/login/      @bo
```

**Support** means that people know where to ask. It has three parts:
- a **channel**: the chat place, for example `#test-help`;
- a **rota**: who answers in each week;
- a **reply time**: how fast you promise to answer, for example 4 hours.

A good rota follows four rules. The person can give support. The person is not on leave. Nobody has two weeks in a row. Everybody shares the work.

```
week 1: ana   week 2: bo   week 3: di   week 4: ana
```

Without owners and support, a broken test waits for weeks, as in the hook.

> **Analogy:** a bus with a driver and a spare driver. If the driver is ill, the bus still runs.

In plain English: every folder has an owner and a backup, and every week has someone on support.

{{check:s20-standards-practice-quiz:q3}}

## Concept 4: observability

**Observability** means you can see what happened without guessing. For tests it begins with a good log line. A good line has the time, the level, the run, the test, the step and the message:

```
2026-03-02T01:14:09Z ERROR run=R42 test=checkout step=pay Timeout 5000ms exceeded
```

With this line, the engineer at 02:00 knows the run, the test and the step in five seconds. The line must never show a secret. A line like `token=abc123` must be masked: `token=***`.

Other evidence helps too: a trace file, a screenshot of the failure and a saved report. They must be saved after a failure, not only after a pass.

> **Common mistake:** a log line that says only `ERROR Timeout`. It tells you that something failed. It does not tell you what.

In plain English: every log line says which run, which test and which step, and hides secrets.

{{check:s20-standards-practice-quiz:q4}}

## Debug mission

The 02:00 failure is real. Fix the log format so the next engineer can find the cause.

{{exercise:s20-standards-practice-log-debug}}

## Boss challenge

Write the ownership list and a four-week support rota for a small team. Use the facts: who can give support and who is on leave.

The academy checks the structure and the facts. It cannot judge if your plan is wise. Ask a teammate to read it too.

{{exercise:s20-standards-practice-support-boss}}

## Check yourself

{{check:s20-standards-practice-quiz:q5}}

> **Interview connection:** "How do you make a test framework easy to grow and support?" A good answer has five parts. One place for each repeated step. Private data for every test. An owner and a backup for each folder. A support rota. Log lines with the run, test and step.

## What you just unlocked

You can judge a framework for reuse, growth, ownership and visibility. Next: communicate the value of your work to a manager.
