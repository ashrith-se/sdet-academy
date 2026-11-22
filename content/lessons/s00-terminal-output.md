> **Mission:** By the end you can read what a command answered (stdout, stderr and exit code), decide whether it succeeded, stop a running command, and triage the usual error messages.

## Hook: green or red?

Dev runs the checkout tests. A page of text scrolls by, some of it looks angry (`WARN`, `deprecated`), and the last line says `1 passed`. Is the run good? The CI server, which has no human watching, has to decide in a millisecond. It does not read the text. It looks at one number. By the end of this lesson you will know which number, and why.

Practice is, as before, scenario-based: real-looking transcripts and small programs. The academy never gives a page a live shell.

## Concept 1: stdout and stderr, the two output pipes

Every program has two text channels toward the terminal:

- **stdout** (standard output): the normal results.
- **stderr** (standard error): problems, warnings, progress messages.

Both usually appear in the same window, so they look alike, but they are separate pipes and can be saved apart.

> **Analogy:** A restaurant kitchen has a serving hatch for dishes (stdout) and a bell for problems (stderr). Customers see dishes; the manager listens for the bell.

```diagram
                +-----------+
 keyboard ----> |  program  | ---- stdout (1) ---> screen / file / next command
 arguments      |           | ---- stderr (2) ---> screen / file
                +-----------+
                     |
                     `---- exit code (a number) -----> the shell / CI
```

You can split them:

| Goal | bash / zsh | PowerShell (for programs like node) |
|---|---|---|
| stdout to a file | `node app.js > out.txt` | `node app.js > out.txt` |
| stderr to a file | `node app.js 2> err.txt` | `node app.js 2> err.txt` |
| both into one file | `node app.js > all.txt 2>&1` | `node app.js *> all.txt` |
| append instead of overwrite | `>>` | `>>` |

> **Warning, destructive:** `>` **overwrites** the target file without asking. Redirecting into a file you care about erases it. Use `>>` to append, and never redirect onto source files.

{{exercise:s00-terminal-output-streams}}

## Concept 2: exit codes, the real verdict

When a process ends it hands back a number, the **exit code** (or exit status). **0 means success, anything else means failure.** The meaning of the others is up to the program, with a few well-known conventions:

| Code | Usual meaning |
|---|---|
| 0 | success |
| 1 | general error (e.g. a failing test run, an uncaught exception in Node) |
| 2 | wrong usage of the command |
| 126 | found, but not executable (permission, remember `x`) |
| 127 | command not found (cmd.exe uses 9009) |
| 130 | stopped with Ctrl+C |
| 137 | killed forcibly (128 + 9) |
| 143 | terminated politely (128 + 15) |

Read it: bash/zsh `echo $?`, PowerShell `$LASTEXITCODE`, cmd `echo %ERRORLEVEL%`. Try this on your own machine (harmless): run `node -e "process.exit(3)"` then read the code. You should see `3`.

This is the heart of how the academy works: your code runs as a real process, and **"passed" means the process exited with 0**. CI servers, `npm test`, Playwright and Git hooks all use the same convention. Nobody reads the text to decide.

{{exercise:s00-terminal-output-exitcode}}

Now a mystery. A tiny test runner marks the wrong things as passed and failed.

{{exercise:s00-terminal-output-verdict-debug}}

> **Common mistake:** Treating "no red text" as success, or "some red text" as failure. Red text is just stderr. Look at the exit code.

{{check:s00-terminal-output-quiz:q1}}

## Concept 3: run, read, stop, inspect, repair

A reliable routine whenever something fails:

1. **Read the last lines first**, then scroll up to the *first* error. Later errors are often consequences.
2. **Check the exit code** to know if the shell sees failure.
3. **Stop** a running command with `Ctrl+C`. If you must stop a process by id, identify it first (see the ports lesson) and never use force or elevated rights on things you do not recognise.
4. **Inspect the environment:** `pwd` (where am I), `node --version` (is it installed), `echo $PATH` / `$env:PATH` (where will it look), `printenv` / `Get-ChildItem Env:` (what settings exist).
5. **Match the message:** "command not found" / "is not recognized" means PATH or a typo; "Permission denied" means the `x` bit or the account's rights; "No such file or directory" / "Cannot find path" means wrong working folder or name; `EADDRINUSE` means a busy port; `ECONNREFUSED` / `ENOTFOUND` means network or proxy problems; `SyntaxError` means your code is malformed.

> **Try this:** On your computer, run `node --version`, then run `node nofile.js`. Read the error. Then run `node --version` again. The first command exits 0, the second prints an error with the cause on the first lines and exits with code 1.

{{check:s00-terminal-output-quiz:q5}}

{{check:s00-terminal-output-quiz:q3}}

## Boss challenge

Write the triage doctor: a function that reads the exit code and the error text and names the problem class, with the right priority between rules and real-world wording from three shells and Node.

{{exercise:s00-terminal-output-boss}}

## Check yourself

The quiz uses transcripts. Read each carefully; the clue is usually in one line.

## Interview connection

> **Interview connection:** "How does a CI pipeline know a test job failed?" A good answer: the process exit code (0 is success), not the log text; the runner (for example Playwright) exits non-zero when any test fails; stderr output alone does not fail the build; and you can force a failing step to surface by making the command exit non-zero.

## What you just unlocked

You can separate stdout from stderr, decode exit codes, avoid the "red text" trap and triage common errors. That finishes the terminal basics. Next: how the web works, because Playwright tests drive a real browser talking to a real server.
