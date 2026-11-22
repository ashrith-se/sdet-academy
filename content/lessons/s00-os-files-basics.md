> **Mission:** By the end you can explain what an operating system does, name the extension of a file, and say which files are hidden.

No experience needed. Every new word gets a plain explanation, and every mistake is just information.

**How this course is practised:** the academy never gives a web page a real terminal. A page that could run any command on your computer would be a safety risk. So you practise with small puzzles and "what would happen" questions. They train the same thinking, with zero risk.

## Hook: the missing pizza file

Mia writes her pizza order in a file called `pizza-order.txt`. An hour later she cannot find it. She searches the Documents folder. Nothing. The file was saved in Downloads all along.

After this lesson, you will know how a computer keeps files, what the names mean, and why Mia's file was "lost". It was never lost. It was somewhere else.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'jpg'` (quote marks) | Text |
| `5` (no quotes) | A number |
| `[ 'a', 'b' ]` | A list of things, in order |
| `// note` | A note for humans. The computer ignores it |

## Concept 1: what an operating system does

Your computer has parts you can touch. The **processor** (CPU) does the thinking. The **memory** (RAM) holds what you are working on right now. The **disk** keeps files, even when the power is off.

Someone has to share these parts between all your programs. That someone is the **operating system**, or **OS**. Windows, macOS and Linux are operating systems.

> **Analogy:** The OS is the manager of a busy restaurant. The programs are the chefs. The manager hands out stoves, counter space and the pantry, so no chef burns down the kitchen.

```diagram
  You click or type
         |
   +-----v------+      +-------------------------+
   |  Programs  | <--> |  Operating system (OS)  |
   |  browser   |      |  files, memory, CPU,    |
   |  VS Code   |      |  network, permissions   |
   +------------+      +------------+------------+
                                    |
                           +--------v--------+
                           |    Hardware     |
                           +-----------------+
```

**In plain English:** the OS is the manager. Programs ask it for files, memory and the network.

{{check:s00-os-files-basics-quiz:q1}}

## Concept 2: Windows, macOS and Linux

There are three big families. They look different but do the same job.

| OS | Where you meet it | Path separator | Shell you meet later |
|---|---|---|---|
| Windows | Most managed computers | `\` as in `C:\project\src` | PowerShell |
| macOS | Apple laptops | `/` as in `/Users/mia/project` | zsh |
| Linux | Servers and test machines in the cloud | `/` | bash |

A **path** is the address of a file. You will learn paths properly in the next lessons. For now, remember one thing: Windows uses a backslash and the other two use a forward slash.

Why care? An SDET (a software tester who writes code) often writes tests on Windows. Later the tests run on a Linux machine. Small differences can break a test, so you will learn to notice them early.

**In plain English:** three families, same job. Windows uses `\`, the others use `/`.

{{check:s00-os-files-basics-quiz:q2}}

## Concept 3: files, folders and extensions

A **file** holds information under a name. A **folder** (also called a **directory**) holds files and other folders. Folders inside folders make a tree.

```diagram
 project/
 |-- package.json
 |-- src/
 |    |-- app.js
 |    `-- notes.md
 `-- backup.zip
```

The **extension** is the ending of a file name, after the last dot. In `notes.md`, the extension is `md`. In `archive.tar.gz` it is `gz`.

> **Analogy:** The extension is a label on a jar, such as "sugar". If you swap the label to "salt", the jar still holds sugar. Rename `photo.png` to `photo.txt` and the picture inside does not change.

Time to try. Find the extension in a file name, and write it down.

{{exercise:s00-os-files-basics-extension}}

> **Common mistake:** counting the first dot. In `archive.tar.gz`, the extension is `gz`, not `tar`. Always look at the LAST dot.

**In plain English:** a folder holds files, and the extension is the label at the end of a file name.

{{check:s00-os-files-basics-quiz:q4}}

## Concept 4: hidden files

Some files are hidden so they do not clutter your view. They are usually settings that a program needs but you rarely open.

On macOS and Linux, a file is hidden when its name **starts with a dot**. Examples are `.env` and `.gitignore`. Windows has a separate "hidden" switch for each file, but tools like Git and Node treat dot-names as settings files on every system.

```diagram
 normal list:          list with hidden files shown:
   README.md             .env
   notes.txt             .gitignore
                         README.md
                         notes.txt
```

> **Analogy:** Hidden files are like the fuse box in your home. It is there and important, but not on the living room wall.

Show hidden files in a terminal with `ls -a` on macOS and Linux. In Windows Explorer, use the View menu and switch on **Hidden items**.

{{exercise:s00-os-files-basics-hidden-file}}

**In plain English:** a name that starts with a dot is hidden.

{{check:s00-os-files-basics-quiz:q3}}

## Debug mission: the wrong ending

A file-sorting helper reports the wrong extension for names with more than one dot. Find the one line to change.

{{exercise:s00-os-files-basics-extension-debug}}

Why it happened: `parts[1]` always picks the second piece. Names with many dots have more pieces, so only the last piece is the real extension.

## Boss challenge

Mini boss: fill in a folder report. It uses everything from this lesson: hidden names, extensions and the shell of each OS.

{{exercise:s00-os-files-basics-boss}}

## Check yourself

Two more questions are waiting in the quiz, including one about capital letters in file names. That one trips up many people.

> **Interview connection:** "A test works on my Windows laptop but fails on the Linux build machine with 'file not found'. What could be wrong?" A good answer mentions capital letters in file names (Linux treats `App.js` and `app.js` as different) and path separators.

## What you just unlocked

You can explain what an OS does, name the three families, read an extension, and find hidden files. Next: **programs, permissions and ZIP files**. You will find out why Sam's `build.sh` said "Permission denied".
