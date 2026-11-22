> **Mission:** By the end you can explain what an operating system does, tell a text file from a program from an archive, spot hidden files, and read a permission string like `rwxr-xr--`.

Welcome to the very first mission. No experience needed. Every term gets explained, and every mistake you make here is just information.

**How this lesson is practised:** the academy never hands a web page a real terminal (a page that could run any command on your computer would be a security risk). So you practise with scenarios, "read the output" questions, and little code puzzles that run for real and check your answer. Same thinking skills, zero risk.

## Hook: the file that would not run

Sam downloads a project from a teammate, opens a terminal, types `./build.sh` and gets `Permission denied`. Sam is sure the project is broken. It is not. The computer is doing exactly what its rules say, and by the end of this lesson you will be able to read those rules.

## Concept 1: what an operating system does

A **computer** has hardware: a processor (CPU) that thinks, memory (RAM) that remembers while it works, storage (disk) that keeps things when switched off, and a screen, keyboard and network connection. Hardware is useless until something shares it fairly between all the programs you run. That something is the **operating system** (OS).

> **Analogy:** The OS is the manager of a busy restaurant. Programs are the chefs. The manager hands out stoves (CPU), counter space (memory), the pantry (files) and the delivery door (network), and makes sure one chef cannot burn down the kitchen.

```diagram
 You click / type
        |
   +----v-----+     +---------------------------+
   | Programs |<--->| Operating system (OS)     |
   | browser  |     | files, memory, CPU share, |
   | VS Code  |     | network, permissions      |
   | Node.js  |     +-------------+-------------+
   +----------+                   |
                          +-------v--------+
                          |   Hardware     |
                          +----------------+
```

The three big families you will meet:

| OS | Typical shell | Path separator | Notes |
|---|---|---|---|
| Windows | PowerShell, Command Prompt | backslash `\` (`C:\project\src`) | Drives have letters (`C:`). |
| macOS | zsh (a shell) in Terminal | forward slash `/` | Built on Unix. |
| Linux | bash (a shell) | forward slash `/` | Very common on servers and CI machines. |

macOS and Linux behave very similarly ("Unix-like"). Windows differs in paths, in some commands and in how file permissions work. As an SDET you will often write tests on Windows or macOS that later run on Linux in a CI (continuous integration) system, so knowing the differences saves real pain.

{{check:s00-os-files-basics-quiz:q1}}

## Concept 2: files, folders, extensions and hidden files

A **file** holds data under a name. A **folder** (also called a directory) holds files and other folders, which makes a tree. The **extension** is the label after the last dot in the name: `notes.txt` has the extension `txt`. It is a hint about what the file contains, nothing more. Rename `photo.png` to `photo.txt` and the contents do not change.

```diagram
 project/
 |-- package.json        text (JSON)
 |-- src/
 |   |-- app.js          text (JavaScript source)
 |   `-- notes.md        text (Markdown)
 |-- .gitignore          hidden file (name starts with a dot)
 |-- build.sh            script/program (macOS/Linux)
 `-- backup.zip          archive (compressed container)
```

**Hidden files.** On macOS and Linux a name that starts with a dot (`.gitignore`, `.env`) is hidden from normal listings; commands like `ls -a` reveal it. Windows has a separate "hidden" attribute set per file (Explorer: View menu, then Show hidden items), so a dot-name is not automatically hidden there, but tools such as Git and Node treat dot-names as "configuration files" everywhere. We will use the dot rule in our code puzzles.

> **Common mistake:** Using `split(".")[1]` to get an extension. For `archive.tar.gz` that returns `tar`, and for `.gitignore` it returns `gitignore`. The extension is what follows the **last** dot, and a dot in position 0 only marks a hidden file.

{{exercise:s00-os-files-basics-kinds}}

Now a mystery. A file-sorting tool misreports extensions. Can you find out why?

{{exercise:s00-os-files-basics-extension-debug}}

## Concept 3: text files, programs, and permissions

A **text file** is just characters you can read in an editor: `.txt`, `.md`, `.json`, `.html`, and also `.js` and `.ts`. Your JavaScript is text. A **program** (executable) is something the OS can launch: `.exe` on Windows, or any file with the "execute" permission on macOS and Linux. A script like `build.sh` is text that a program (the shell) reads and runs, which is why it needs the execute permission too. So `.js` is text, and **Node.js** (a program) is what reads and runs it. We meet Node in the next stage.

**Permissions** decide who may do what with a file. On macOS and Linux every file has three kinds of user and three kinds of action:

```diagram
   - r w x   r - x   r - -        <- the 10 characters from "ls -l"
   | \___/   \___/   \___/
   |  owner   group   others
   |
   type: "-" file, "d" directory

   r = read    w = write (change)    x = execute (run / enter a folder)
```

So `-rwxr-xr--` means: a regular file; the owner can read, write and run it; the group can read and run it; everyone else can only read. Our `build.sh` in the hook had `-rw-r--r--`: nobody has `x`, so `./build.sh` gives `Permission denied`. The fix, for a script you trust, is `chmod u+x build.sh` (give the owner the execute bit). Folders show `x` too, because "execute" on a folder means "you may step inside".

On **Windows** permissions are managed differently (access control lists, visible under file Properties, then Security). The idea is the same: the OS decides who may read, change or run a thing. A Windows file runs because of its type (`.exe`, `.bat`, `.ps1` through PowerShell policy), not an `x` bit.

{{check:s00-os-files-basics-quiz:q3}}

{{exercise:s00-os-files-basics-mode}}

## Concept 4: ZIP archives and project folders

A **ZIP** file packs many files into one compressed container, great for sending a project by email. You cannot run a project from inside the ZIP: **extract** it first.

| Task | Windows (PowerShell) | macOS / Linux |
|---|---|---|
| Extract a ZIP | `Expand-Archive -Path project.zip -DestinationPath project` (or right-click, Extract All) | `unzip project.zip -d project` |

Always extract into a **new, empty folder** so unexpected files do not mix with your own. A **project folder** is the one folder that holds everything a project needs (code, `package.json`, tests). Tools find things relative to that folder, so keep it tidy, avoid giant paths, and never work from inside the Downloads pile.

> **Try this:** Think of the three project folders on your computer right now. Which have a hidden `.git` folder? That folder is how Git remembers history. You will meet it in Stage 5.

## Boss challenge

Time to be the detective. Given the raw lines of a folder listing, report the hidden entries and the real executables, with spaces in names and tricky entries included.

{{exercise:s00-os-files-basics-boss}}

## Check yourself

Take the quiz below. Scenario questions use realistic output, exactly as you will see it at work.

## Interview connection

> **Interview connection:** "A script works on my Mac but fails in CI on Linux with `Permission denied`. What could it be?" A good answer mentions the execute permission bit (`chmod +x`, and that Git can track it), line endings or path separators, and case-sensitive file names on Linux (`App.js` is not `app.js`).

## What you just unlocked

You can describe what the OS does, classify files, spot hidden files, read permission strings, and handle ZIP files safely. Skill unlocked: **Computer, OS and files**. Next: paths and the current working directory, the thing that makes `./build.sh` mean what it means.
