> **Mission:** By the end you can say if a file is text, a program or an archive, read a permission string, and open a ZIP file the safe way.

## Hook: "Permission denied"

Sam gets a project from a teammate. In the terminal Sam types `./build.sh` and the computer answers `Permission denied`. Sam thinks the project is broken. It is not. The computer is following its rules, and in ten minutes you will be able to read those rules.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'program'` (quotes) | Text |
| `true` / `false` | A yes or no answer, written without quotes |
| `[ 'a', 'b' ]` | A list. The items are separated by commas |
| `{ name: 'x' }` | A set of labelled facts, inside curly braces |
| `// note` | A note for humans. The computer ignores it |

## Concept 1: text files and programs

A **text file** holds letters you can read: `.txt`, `.md`, `.json`, `.html`. Your JavaScript is text too. You can open it in any editor.

A **program** is a file the operating system can start. On Windows, `.exe` and `.msi` files are programs. When you double-click one, it runs.

An **archive** packs many files into one file. `.zip` is the best known.

```diagram
  notes.md      text       you read it
  app.js        text       Node.js reads it and runs it
  setup.exe     program    the OS starts it
  photos.zip    archive    many files packed in one
```

> **Analogy:** A text file is a recipe card. A program is the cook. An archive is a lunch box with many recipe cards inside.

Notice something: `app.js` is text, and it does nothing by itself. A program (Node.js) must read it. You will meet Node in the next stage.

{{exercise:s00-files-permissions-zip-kind}}

**In plain English:** text is read, programs are started, archives hold other files.

{{check:s00-files-permissions-zip-quiz:q1}}

## Concept 2: permissions, or who may do what

On macOS and Linux, every file carries a list of rules. The rules say **who** may do **what**.

- Who: the **owner**, the **group**, and **others**.
- What: **r** (read), **w** (write, meaning change) and **x** (run, or enter a folder).

The terminal command `ls -l` shows the rules as ten characters. Here is an example line you might see on your own computer (the name and numbers will differ):

```
-rw-r--r--  1 sam  staff  120 Nov 22 09:00 build.sh
```

```diagram
   -   rw-    r--    r--
   |   |      |      |
   |   |      |      +-- others: read only
   |   |      +-- group: read only
   |   +-- owner: read and write, NOT run (no x)
   +-- type: "-" is a file, "d" is a folder
```

> **Analogy:** A hotel key card. Some cards open only your room, some open the gym too. The rules say whose card opens which door.

Windows keeps rules too. You see them in a file's Properties, on the Security tab. The idea is the same.

{{exercise:s00-files-permissions-zip-read-mode}}

**In plain English:** r, w and x say who may read, change and run a file. A dash means "no".

{{check:s00-files-permissions-zip-quiz:q2}}

## Concept 3: solving "Permission denied"

Now you can solve Sam's mystery. Look again at `-rw-r--r--`. There is no `x`, so nobody may run the file. The computer is protecting Sam. If Sam trusts the script, the fix is one command in the terminal:

```
chmod u+x build.sh
```

Read it as: "change mode: for the user (owner), add x, on build.sh". After that, the owner group shows `rwx`.

> **Common mistake:** running `chmod` on a file you do not trust. Permissions exist to protect you. Add `x` only to scripts that you understand.

You cannot run `chmod` in this academy. It is practised as a puzzle: fix the permission string.

{{exercise:s00-files-permissions-zip-mode-debug}}

**In plain English:** no `x` means the file cannot run. `chmod u+x` adds it for the owner.

{{check:s00-files-permissions-zip-quiz:q3}}

## Concept 4: ZIP files and project folders

A **ZIP** file packs many files into one smaller file. It is perfect for sending a project by email.

You cannot work inside the packed file. You must **extract** it first, which means "unpack it into a folder". Always extract into a **new, empty folder**, so the files do not mix with your other things.

| System | How to extract |
|---|---|
| Any | Right-click the file and choose Extract (Windows: Extract All) |
| Windows PowerShell | `Expand-Archive -Path project.zip -DestinationPath project` |
| macOS or Linux | `unzip project.zip -d project` |

A **project folder** is the one folder that holds everything a project needs: code, settings and tests. Tools look for things relative to that folder, so keep it tidy.

> **Try this:** On your own computer, make a new empty folder called `zip-test`. Put two small text files in it, right-click it and make a ZIP. Then extract the ZIP into a different new folder. Count the files. They should match.

{{check:s00-files-permissions-zip-quiz:q4}}

**In plain English:** extract a ZIP into a new empty folder before you use it.

## Boss challenge

Sort the files into the three drawers: text, program and archive. Two files are in the wrong drawer.

{{exercise:s00-files-permissions-zip-boss}}

## Check yourself

One quiz question compares Windows with Linux. It checks that you understood the idea, not only the letters.

> **Interview connection:** "A script works on my Mac but fails on the build machine with Permission denied. What could it be?" A good answer says: the execute permission may be missing (`chmod +x`), and mentions that capital letters in file names and path separators can also differ between systems.

## What you just unlocked

You can say what kind of file you hold, read a permission string, fix a "Permission denied" and open a ZIP. Next: **paths**, the addresses that make `./build.sh` mean what it means.
