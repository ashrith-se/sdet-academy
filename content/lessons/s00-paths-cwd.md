> **Mission:** By the end you can read any file path, say whether it is absolute or relative, work out where a relative path lands from a given folder, and predict what `cd` does.

## Hook: "it works on my machine"

Priya's test script reads `config.json`. It runs perfectly when she launches it from the project folder. Her teammate launches the same script from his home folder and gets `file not found`. Same code, same file, different result. The culprit is almost always the **current working directory**, and today you learn to see it.

This lesson is practised with scenarios and code puzzles (the academy never gives a web page a real shell). The code you write uses Node's `node:path` module, the same tool real test frameworks use.

## Concept 1: paths, absolute and relative

A **path** is the address of a file or folder. Two kinds:

- **Absolute path:** starts from the very top of the file system, so it means the same thing wherever you stand. `/home/sam/app/config.json` (macOS/Linux) or `C:\Users\sam\app\config.json` (Windows).
- **Relative path:** starts from "where I am now". `src/app.js` or `..\data\a.json`.

> **Analogy:** An absolute path is a full postal address: "12 Oak Street, Springfield". A relative path is directions: "second door on the left". The directions only work if you know where the person starts.

```diagram
 /                     <- root (macOS/Linux). Windows: C:\ , D:\ ...
 `-- home
     `-- sam
         |-- app          <- you are standing here (cwd)
         |   |-- src
         |   `-- config.json
         `-- data
             `-- a.json

 from app:  config.json     -> /home/sam/app/config.json
 from app:  ../data/a.json  -> /home/sam/data/a.json
 from app:  .               -> /home/sam/app   (this folder)
```

Special names: `.` is "this folder", `..` is "the parent folder (one level up)". Separators: `/` on macOS and Linux, `\` on Windows (PowerShell also accepts `/`). Windows paths begin with a **drive letter** (`C:`); Windows paths are usually case-insensitive, Linux paths are case-sensitive (`App.js` and `app.js` are different files there).

The shell also gives you the shortcut `~` for your **home folder** (`/home/sam`, `/Users/sam`, `C:\Users\sam`). It is expanded by the shell, so a program that receives the text `~/notes.txt` by itself sees a relative path.

{{exercise:s00-paths-cwd-describe}}

## Concept 2: the current working directory (cwd)

Every running program has a **current working directory**: the folder that relative paths start from. When you open a terminal in a folder, that folder is the cwd of the terminal. When the terminal starts Node, Node inherits it.

Show it: `pwd` in bash/zsh (print working directory); in PowerShell `pwd` also works (an alias of `Get-Location`). Change it with `cd` (change directory):

| You type | bash / zsh | PowerShell |
|---|---|---|
| Go into a folder | `cd projects` | `cd projects` |
| Go up one level | `cd ..` | `cd ..` |
| Go home | `cd ~` (or just `cd`) | `cd ~` |
| Go back to previous folder | `cd -` | `cd -` (PowerShell 7 and newer) |
| Another drive | not applicable | `cd D:\data` |

`node app.js` inside `/home/sam/app` has the cwd `/home/sam/app`, so `readFile("config.json")` finds `/home/sam/app/config.json`. Launch from `/home/sam` instead and Node looks for `/home/sam/config.json`. Mystery solved for Priya.

In Node code, `process.cwd()` tells you the cwd, and `path.resolve(cwd, rel)` computes where a relative path lands.

```js
import path from 'node:path';
console.log(path.posix.resolve('/home/sam/app', '../data/a.json'));
```
Output: `/home/sam/data/a.json`

> **Common mistake:** Building paths by gluing strings (`cwd + '/' + rel`). That cannot understand `..`, `.`, a leading `/`, or Windows backslashes. Use `node:path`.

{{exercise:s00-paths-cwd-resolve}}

{{check:s00-paths-cwd-quiz:q2}}

## Concept 3: paths with spaces, and `cd` in action

A space ends an argument in the shell, so `cd My Documents` is read as two arguments. **Quote** it: `cd "My Documents"` (works in both PowerShell and bash). We drill this in the terminal lessons.

Now a simulation bug. A teaching tool shows crazy prompts after `cd ..`. Be the detective.

{{exercise:s00-paths-cwd-cd-debug}}

> **Common mistake:** Thinking `cd` changes things permanently. It only moves *this terminal's* cwd. A new terminal window starts in its own folder again.

{{check:s00-paths-cwd-quiz:q4}}

## Boss challenge

Simulate a full terminal session: `cd`, `cd ~`, `cd ~/notes`, `cd -`, absolute paths and climbing above the root. No step-by-step help this time; the instructions list the rules and the hidden tests probe the edges.

{{exercise:s00-paths-cwd-boss}}

## Check yourself

The quiz mixes prediction and scenarios, including a Windows question and the spaces-in-paths trap.

## Interview connection

> **Interview connection:** "Why does a test pass locally but fail in CI with 'file not found'?" A good answer mentions the working directory differing (CI runs from the repo root or another folder), relative paths, case sensitivity on Linux and path separators, and suggests resolving paths from a known anchor (the project root or `import.meta.dirname`) rather than from the cwd.

## What you just unlocked

You can read absolute and relative paths on any OS, predict where a relative path lands, and explain cwd bugs. Next: processes, ports and the environment, the invisible context your programs run in.
