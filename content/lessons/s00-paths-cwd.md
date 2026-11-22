> **Mission:** By the end you can read a file path, say if it is absolute or relative, and find where a relative path lands.

## Hook: "it works on my machine"

Priya writes a script that reads a file called `config.json`. It works when she starts it from her project folder. Her teammate starts the same script from his home folder and sees `file not found`. Same code. Same file. Different result.

The culprit is the **current working directory**. By the end of this lesson, you will see it too.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'/home/sam'` (quote marks) | Text. Here, a path written as text |
| `[ 'a', 'b' ]` | A list. Items are separated by commas |
| `export const x = ...;` | Make a labelled box called `x` |
| `// note` | A note for humans. The computer ignores it |

## Concept 1: absolute and relative paths

A **path** is the address of a file or folder. There are two kinds.

An **absolute path** gives the whole address, starting at the very top of the file system. It means the same thing wherever you stand: `/home/sam/app/config.json` (macOS and Linux) or `C:\Users\sam\app\config.json` (Windows).

A **relative path** gives directions from where you are now: `src/app.js`.

> **Analogy:** An absolute path is a full postal address: "12 Oak Street, Springfield". A relative path is "second door on the left". The directions only work if you know where the person starts.

```diagram
 /                      <- the top (root). Windows: C:\ or D:\
 `-- home
     `-- sam
         |-- app        <- you stand here
         |    |-- src
         |    `-- config.json
         `-- data
              `-- a.json
```

Time for a quick win.

{{exercise:s00-paths-cwd-absolute}}

**In plain English:** absolute means the full address. Relative means directions from here.

{{check:s00-paths-cwd-quiz:q1}}

## Concept 2: three special names

Three small names save a lot of typing. Learn these and paths become easy.

| Name | Meaning | Example, standing in `/home/sam/app` |
|---|---|---|
| `.` | This folder | `./config.json` is `/home/sam/app/config.json` |
| `..` | The parent folder, one step up | `../data/a.json` is `/home/sam/data/a.json` |
| `~` | Your home folder | `~/notes.txt` is `/home/sam/notes.txt` |

Walk it step by step. Standing in `app`, the path `../data/a.json` means: "go up one (to `sam`), go into `data`, find `a.json`".

```diagram
  start:  /home/sam/app
  ..   :  /home/sam            (went up)
  data :  /home/sam/data       (went down)
  a.json: /home/sam/data/a.json
```

**Separators.** Windows uses `\` between folders. macOS and Linux use `/`. PowerShell, the Windows shell, accepts both.

**Capital letters.** On Linux, `App.js` and `app.js` are two different files. Windows and macOS normally treat them as the same.

{{exercise:s00-paths-cwd-resolve}}

> **Common mistake:** forgetting that `..` happens FIRST. `../data` does not mean "the data folder inside here". It means "go up, then into data".

**In plain English:** `.` is here, `..` is one up, `~` is home.

{{check:s00-paths-cwd-quiz:q2}}

## Concept 3: the current working directory

Every running program has a **current working directory**, or **cwd**. It is the folder where relative paths start. When you open a terminal in a folder, that folder is its cwd. When the terminal starts a program, the program gets the same cwd.

> **Analogy:** The cwd is the room you are standing in. "The lamp" means the lamp in THIS room. Move to another room and "the lamp" means a different lamp.

This is Priya's mystery. Her script asks for `config.json`, a relative path. Started in `/home/priya/app`, it finds `/home/priya/app/config.json`. Started in `/home/priya`, it looks for `/home/priya/config.json` and finds nothing.

Two commands to know. You can type them in a terminal on your own computer. This academy does not give you a real terminal, so here we show what they print:

| You type | What it does | You see |
|---|---|---|
| `pwd` | Prints the current folder | `/home/priya/app` |
| `cd ..` | Moves one folder up | (nothing; `pwd` now shows `/home/priya`) |

`pwd` works in macOS, Linux and in PowerShell. In PowerShell the answer looks like `C:\Users\priya\app`.

{{exercise:s00-paths-cwd-cwd-debug}}

> **Common mistake:** thinking `cd` changes things for good. It only moves THIS terminal. A new terminal window starts in its own folder.

**In plain English:** relative paths start from the folder the program was launched in.

{{check:s00-paths-cwd-quiz:q3}}

## Boss challenge

You start in `/home/sam/app/src` and must end in `/home/sam/data/reports`. The code that walks the steps is written for you. You only change the list of steps.

{{exercise:s00-paths-cwd-boss}}

## Check yourself

The quiz asks about the home folder `~`, Windows drive letters, and the Priya mystery again with new words.

> **Interview connection:** "A test passes locally but fails on the build server with file not found. Why?" A good answer names the working directory (the build server may start from another folder), relative paths, capital letters on Linux, and path separators. Good test code builds paths from a known starting point, not from wherever it was launched.

## What you just unlocked

You can read absolute and relative paths, follow `..`, and explain a "works on my machine" mystery. Next: **processes, ports and localhost**, the unseen things that run while you use a computer.
