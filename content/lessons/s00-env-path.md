> **Mission:** By the end you can read and set environment variables in each major shell, explain how PATH makes commands findable, and diagnose "command not found" and "not recognised".

## Hook: "node is not recognised"

Mina installs Node.js, opens a terminal, types `node --version`, and PowerShell answers: `The term 'node' is not recognized...`. She is sure the install failed. It did not. Her terminal simply does not know **where to look**. Once you understand the PATH, this class of problem takes a minute, not an afternoon.

Practice here is scenario-based (the academy never hands a page a real shell), with code puzzles that run for real.

## Concept 1: environment variables

An **environment variable** is a named piece of text that the operating system hands to every program it starts. Think of them as the settings on the program's "desk" when it begins work: your user name, your home folder, a temporary folder, a token, a port number.

> **Analogy:** When a new employee starts, they get a welcome pack: name badge, desk number, wifi password. Environment variables are the welcome pack every process receives from its parent.

| Task | bash / zsh | PowerShell | cmd |
|---|---|---|---|
| Read one | `echo $HOME` | `$env:USERPROFILE` | `echo %USERPROFILE%` |
| List all | `printenv` (or `env`) | `Get-ChildItem Env:` | `set` |
| Set for this window | `export MODE=test` | `$env:MODE = "test"` | `set MODE=test` |

In Node.js: `process.env.MODE` is the string `"test"`, or `undefined` if unset. Even digits arrive as text: `process.env.PORT` is `"4320"`, so use `Number(process.env.PORT)`.

Rules worth remembering:
- A variable you set this way belongs to *that* terminal and the programs it starts. Another window does not see it. Permanent variables are set in your OS settings (Windows: user environment variables in System Properties; no admin rights are needed for *user* variables) or a shell profile file.
- Environment variables are how tools get **configuration and secrets** without hard-coding them: base URLs, tokens, `CI=true`. Never commit real secrets (a `.env` file with passwords) to Git.

{{exercise:s00-env-path-expand}}

{{check:s00-env-path-quiz:q2}}

## Concept 2: PATH, the list of places to look

When you type `node`, the shell does not search your whole disk. It looks at one special variable named `PATH`: a list of folders. It walks the list **left to right**, checks each folder for a program with that name, and runs the **first** match.

```diagram
 you type:  node --version
     |
     v
 PATH = C:\Program Files\nodejs ; C:\Windows\System32 ; C:\Tools
        |-- 1st: has node.exe?  YES -> run it, stop looking
        |-- 2nd: (not checked)
        `-- 3rd: (not checked)

 no folder has it?  -> "not recognized" (PowerShell)
                       "command not found" (bash/zsh)
```

Separator: **`;` on Windows**, **`:` on macOS/Linux** (a colon would clash with `C:`). Windows also tries the extensions listed in `PATHEXT` (`.COM;.EXE;.BAT;.CMD...`), so `node` finds `node.exe`. The current folder is **not** searched automatically; run a script there with a path: `./deploy.sh` (bash) or `.\deploy.ps1` (PowerShell).

See your PATH: `echo $PATH` (bash/zsh), `$env:PATH -split ';'` (PowerShell, one folder per line). Find which file would run: `which node` (bash/zsh), `where.exe node` or `Get-Command node` (PowerShell).

{{exercise:s00-env-path-split}}

Now a mystery where two copies of a tool exist and the wrong one runs.

{{exercise:s00-env-path-order-debug}}

## Concept 3: diagnosing "command not found"

A checklist you can follow in order:

1. **Typo?** `ndoe` is not `node`.
2. **Is it installed?** Does the program exist somewhere (look in the install folder)?
3. **Is its folder in PATH?** If not, add it (installer option, or user environment variables).
4. **Did you open a NEW terminal after changing PATH?** Running terminals keep the PATH they started with. This one trips everybody.
5. **Is the wrong copy first?** `which`/`Get-Command` shows which one runs.
6. **Is it a script in the current folder?** Use `./name`.

> **Common mistake:** Editing PATH and testing in the same terminal window. Close it and open a new one.

> **Warning:** Editing PATH replaces the whole value if you paste carelessly. Add one folder at a time through the OS settings dialog, and never remove entries you do not understand.

{{check:s00-env-path-quiz:q1}}

{{check:s00-env-path-quiz:q5}}

## Boss challenge

Build the heart of `which`: given a PATH string, the list of files that exist and the platform, return the file the shell would run. Windows extension rules, case-insensitivity and explicit paths all appear in the hidden checks.

{{exercise:s00-env-path-boss}}

## Check yourself

The quiz has a realistic error transcript, a Node-side question and a secrets habit question.

## Interview connection

> **Interview connection:** "How do you pass configuration (like a base URL or credentials) to your test suite without hard-coding it?" A good answer: environment variables read through `process.env` with sensible defaults, a `.env` file kept out of version control, different values per environment in CI, and validating that required variables exist at start-up with a clear error.

## What you just unlocked

You can read, set and expand environment variables across shells, explain PATH lookup order and PATHEXT, and diagnose a missing command systematically. Next: the terminal itself.
