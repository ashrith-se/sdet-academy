> **Mission:** By the end you can name the parts of a command line, open a terminal in your project folder, read and build the everyday file commands in both PowerShell and bash/zsh, and handle spaces and dangerous commands safely.

## Hook: the black window that scares everyone

A terminal looks like a hacker movie: a black window, a blinking cursor, no buttons. In reality it is just a very precise chat with your computer: you type one sentence (a command), it answers with text. Engineers love it because everything you type can be repeated, saved in a script, and run on a server where there is no mouse at all. Playwright, npm, Git and CI all live there.

**How this lesson is practised:** the academy never gives a web page a real shell, because a page that could run any command on your machine would be dangerous. So you learn by reading transcripts, answering "what would happen?" questions, and writing small programs that parse and build commands. They run for real and check your logic, and on your own machine you will use the commands for real.

## Concept 1: terminal, shell, command, argument, flag

- **Terminal:** the window that shows text and takes your keystrokes (Windows Terminal, macOS Terminal, the panel inside VS Code).
- **Shell:** the program inside that reads your line and runs it. **PowerShell** on Windows, **zsh** on modern macOS, **bash** on most Linux. (`cmd` is the old Windows shell.)
- **Command:** the program or built-in action to run.
- **Argument:** what the command works on.
- **Flag (option):** a switch that changes behaviour. Starts with `-` (short) or `--` (long).

> **Analogy:** The terminal is the phone, the shell is the operator who understands you, the command is what you ask for ("pizza"), arguments are the details ("large, pepperoni"), flags are the preferences ("--extra-cheese").

```diagram
   git   commit   -m   "fix typo"
   |      |        |       |
   |      |        |       `-- argument (the message text)
   |      |        `---------- flag (short option: -m = message)
   |      `------------------- argument (the sub-command)
   `-------------------------- command (program to run)
```

The shell cuts your line into pieces at **spaces**. That single fact explains the next ten problems you will meet. Quotes group words into one piece: `"fix typo"`.

{{exercise:s00-terminal-basics-tokenize}}

{{exercise:s00-terminal-basics-anatomy}}

## Concept 2: opening a terminal in the right folder

Remember the working directory? A terminal starts in *some* folder, and relative paths depend on it. Three easy ways to start in your project:

1. **VS Code:** open the folder (File, Open Folder), then Terminal menu, New Terminal. It starts in that folder.
2. **Windows Explorer:** open the folder, click the address bar, type `powershell`, press Enter.
3. **macOS Terminal:** right-click the folder, "New Terminal at Folder" (enable it in Services settings) or type `cd ` and drag the folder into the window.

Check where you are with `pwd` (bash/zsh and PowerShell) and look around with `ls`.

> **Common mistake:** Running a project command from the wrong folder (your home folder, or one level too high) and getting "no package.json found" or "file not found". First look at the prompt, then run `pwd`.

## Concept 3: the everyday file commands, in both shells

| Task | bash / zsh (macOS, Linux) | PowerShell (Windows) |
|---|---|---|
| Where am I? | `pwd` | `Get-Location` (alias `pwd`) |
| List files | `ls` (`ls -la` shows hidden and details) | `Get-ChildItem` (aliases `ls`, `dir`; add `-Force` for hidden) |
| Change folder | `cd src` | `cd src` (alias of `Set-Location`) |
| View a file | `cat README.md` | `Get-Content README.md` (alias `cat`) |
| Create a folder | `mkdir out` | `New-Item -ItemType Directory -Path out` (also `mkdir out`) |
| Create an empty file | `touch a.txt` | `New-Item a.txt` |
| Copy | `cp a.txt b.txt` | `Copy-Item a.txt b.txt` |
| Rename / move | `mv a.txt b.txt` | `Move-Item a.txt b.txt` |
| Delete one file | `rm a.txt` | `Remove-Item a.txt` |
| Get help | `man ls` or `ls --help` | `Get-Help Get-ChildItem` |

Tips: press **Tab** to auto-complete names (and it adds quotes for you); press the **Up arrow** to recall the previous command; **Ctrl+C** stops a running command; `cls`/`clear` tidies the screen.

> **Warning, destructive:** `rm`, `Remove-Item` and overwriting with `cp`/`mv` are **permanent**: there is no recycle bin. Read the command twice, check with `ls` what it will touch, and prefer single named files. This academy never asks you to run recursive deletes (`rm -r`, `Remove-Item -Recurse`), wildcards such as `rm *`, or anything with `sudo` / "Run as administrator". If a tutorial tells you to, stop and ask first.

**Paths with spaces.** `rm my notes.txt` hands the shell **two** arguments: `my` and `notes.txt`. Quote it: `rm "my notes.txt"` (single quotes `'my notes.txt'` are the safest, since `$` and other symbols are then taken literally).

{{exercise:s00-terminal-basics-spaces-debug}}

{{check:s00-terminal-basics-quiz:q4}}

> **Common mistake:** Copy-pasting commands from the internet without reading them. Ask three questions: what does each part do, what could it overwrite or delete, and do I really need elevated rights?

{{check:s00-terminal-basics-quiz:q5}}

## Concept 4: PowerShell and bash are different languages

They look similar because they share aliases (`ls`, `cd`, `cat`, `pwd`). Underneath:

- PowerShell commands are **cmdlets** named Verb-Noun (`Get-ChildItem`), and they pass **objects**, not plain text.
- bash commands are small programs that pass **text**, with terse options (`ls -la`).
- Paths: PowerShell takes `C:\Users\sam` or `C:/Users/sam`; bash uses `/home/sam`.
- Variables: `$env:NAME` vs `$NAME` (you met this already).
- **Git Bash** on Windows gives you bash there: this academy's own scripts use Node, so they run the same everywhere.

{{check:s00-terminal-basics-quiz:q6}}

## Boss challenge

Write the "command builder" that a documentation tool needs: one task, two shells, correct quoting, and a built-in refusal to produce dangerous deletes.

{{exercise:s00-terminal-basics-boss}}

## Check yourself

Quiz time. Vocabulary first, then a realistic problem.

## Interview connection

> **Interview connection:** "What is the difference between PowerShell and bash, and why do test scripts have to care?" A good answer: different syntax and object versus text pipelines, different path and quoting rules, CI usually runs Linux/bash while developers may use Windows, so prefer cross-platform tools (Node scripts, `npm run`) over shell-specific one-liners and always quote paths.

## What you just unlocked

You can name command parts, build safe commands for two shells, and spot quoting and deletion dangers. Next: what commands *answer*: standard output, standard error and exit codes.
