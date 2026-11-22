> **Mission:** By the end you can read what a command prints, know if it passed from its exit code, and stop a program that keeps running.

## Hook: green on screen, red in the pipeline

A teammate says: "The build printed lots of red text, but everything is fine." The next day: "The build printed nothing, and the pipeline says failed." Both can be true. The text on the screen is only part of the story. The rest is hidden in a small number. Let us find it.

**How this lesson is practised:** with real-looking transcripts. In "Try it on your computer" boxes you can check the real thing yourself.

## Code you will see

| What it looks like | What it means |
|---|---|
| `0` (no quotes) | A number |
| `'passed'` (quotes) | Text |
| `exitCode === 0` | "Is the exit code equal to 0?" (a question that is true or false) |
| `cond ? 'a' : 'b'` | "If the condition is true give `a`, otherwise give `b`" |

## Concept 1: stdout and stderr

Every program has two ways to talk to you.

- **stdout** (standard output) carries normal results.
- **stderr** (standard error) carries errors and warnings.

Both show in the same terminal, so they look alike. But the computer keeps them in separate channels, so a tool can store the results in one file and the problems in another.

> **Analogy:** A restaurant kitchen has a window for finished dishes (stdout) and a bell for problems (stderr). The waiter hears both, but they are different signals.

```diagram
  your program
     |--- stdout ---> results   (the dish)
     `--- stderr ---> problems  (the bell)
              both appear in the terminal
```

> **Try it on your computer:** type `node --version`. The version goes to stdout. Then type `node nofile.js`. The error goes to stderr, and you will see a message that starts with `Error: Cannot find module`.

{{exercise:s00-terminal-output-which-stream}}

**In plain English:** normal answers use stdout, complaints use stderr.

{{check:s00-terminal-output-quiz:q1}}

## Concept 2: the exit code

When a program ends, it hands the shell **one small number**. This is the **exit code**.

- `0` means success.
- Any other number (`1`, `2`, `127`...) means something went wrong.

Test runners, build tools and pipelines look at this number, not at the colour of the text.

> **Analogy:** A teacher can write long comments on your test, but the pipeline only reads the grade at the top. Zero is "pass". Anything else is "not pass".

How to see it:

| Shell | Command to print the exit code of the last command |
|---|---|
| bash, zsh | `echo $?` |
| PowerShell | `$LASTEXITCODE` |

> **Try it on your computer (macOS or Linux):** type `node --version`, then `echo $?`. You see `0`. Now type `node nofile.js`, then `echo $?`. You see `1`. In PowerShell, use `$LASTEXITCODE` instead of `echo $?`.

{{exercise:s00-terminal-output-exit-code}}

> **Common mistake:** deciding by the colour or the words. A warning in red with exit code 0 is a pass. A silent program with exit code 1 is a fail.

**In plain English:** exit code 0 passed. Anything else failed.

{{check:s00-terminal-output-quiz:q3}}

Now a bug in a tiny report tool. It says `passed` for the wrong number.

{{exercise:s00-terminal-output-verdict-debug}}

## Concept 3: stopping, and finishing the job

Some programs finish by themselves, like `node --version`. Others keep running on purpose, like a web server. The prompt does not come back, because the program is still working.

To stop it, press **Ctrl+C** in that terminal. The program gets a chance to close properly and the prompt returns. If the program is still running after Ctrl+C, the previous lesson showed you the careful way to find and stop one process.

Two small leftovers, now that you have the vocabulary:

- **Inspect an environment variable.** Use `echo $HOME` (macOS, Linux) or `$env:USERPROFILE` (PowerShell). The output goes to stdout.
- **"Command not found"** is printed on stderr, and its exit code is 127 on macOS and Linux. It means "no PATH folder has this program". You solved it with the PATH checklist before.

{{check:s00-terminal-output-quiz:q5}}

## Boss challenge

Three transcripts, three verdicts. Remember: only the exit code decides.

{{exercise:s00-terminal-output-boss}}

## Check yourself

The quiz includes a question about a command with a typo and what exit code you expect.

> **Interview connection:** "How does a CI pipeline know a test step failed?" A good answer: the test command returns a non-zero exit code, and the pipeline stops or marks the step failed. Output text is for people and logs.

## What you just unlocked

You can read stdout and stderr, use the exit code as the verdict, and stop a running program. Next: **the web**. You will see how a browser and a server talk to each other.
