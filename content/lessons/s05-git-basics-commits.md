> **Mission:** By the end you can name the three places a change lives, read `git status`, and make a commit with exactly the files you want.

**Hook:** It is Friday evening. You fixed a bug and also left a half-written experiment in another file. You run `git add .` and `git commit`, and the experiment lands in the team's history for everyone to see. Git is not hard, but it does exactly what you tell it. Today you learn to tell it precisely.

> **How this lesson is practised:** the academy never gives a web page a real terminal. That is a safety rule. So you practise Git with **scenarios**. You predict outputs and read status screens. You write the commands as text, and a checker runs them on a small pretend repository. Please ALSO try every command in your own terminal, in a throwaway folder. The lesson gives exact, safe commands and the output they really produce (checked with Git 2.55).

## Concept 1: Three places, one flow

**Git** is a tool that records the history of your project as a series of snapshots called **commits**. A project folder tracked by Git is a **repository** ("repo"). Every change travels through three places:

```diagram
 WORKING TREE        STAGING AREA          REPOSITORY
 (your files)        (the "index")         (the history)
 +------------+  git add   +------------+  git commit  +-----------+
 | a.txt edit | ---------> | a.txt edit | -----------> | commit #3 |
 | b.txt new  |            |            |              | commit #2 |
 +------------+ <--------- +------------+              | commit #1 |
              git restore --staged                      +-----------+
```

> **Analogy:** Packing for a trip. Your room (working tree) is full of things. The suitcase (staging area) holds only what you chose to take. Closing and sealing the suitcase and putting it in the cupboard (commit) makes a permanent snapshot. You decide what goes in the suitcase.

Try it in a throwaway practice folder (Git Bash is the easiest on Windows; create files with your editor if you prefer another shell):

```
mkdir git-practice
cd git-practice
git init -b main
git config user.name "Practice Learner"
git config user.email "learner@example.test"
```
Expected: `Initialized empty Git repository in .../git-practice/.git/`. The two `git config` lines (without `--global`) set a name for commits in this folder only.

## Concept 2: The everyday commands

| Command | What it does | Changes anything? |
|---|---|---|
| `git status` | shows the state of the three places | no |
| `git add <file>` | stages a file (puts it in the suitcase) | staging area |
| `git commit -m "message"` | records the staged files as a snapshot | history |
| `git log --oneline` | lists commits, newest first | no |
| `git diff` | shows changes NOT yet staged | no |
| `git diff --staged` | shows staged changes | no |
| `git restore --staged <file>` | takes a file out of the staging area (edits stay) | staging area |

Here is a full little round, with the real output.

```
echo "hello" > notes.txt
git status
```
```
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	notes.txt

nothing added to commit but untracked files present (use "git add" to track)
```
```
git add notes.txt
git commit -m "Add notes"
```
```
[main (root-commit) 278ec3e] Add notes
 1 file changed, 1 insertion(+)
 create mode 100644 notes.txt
```
(Your commit id will be different.) Then:

```
echo "second line" >> notes.txt
git status --short
git diff
```
```
 M notes.txt
diff --git a/notes.txt b/notes.txt
index ce01362..27019c3 100644
--- a/notes.txt
+++ b/notes.txt
@@ -1 +1,2 @@
 hello
+second line
```
In a diff, a line that starts with `+` was added. A line that starts with `-` was removed.

> **Common mistake:** `git commit` with nothing staged. Untracked files are not committed until you `git add` them. Read the message Git prints; it tells you exactly what is missing.

### Reading the short status

`git status --short` prints two letters per file: the **first** is the staging area, the **second** the working tree.

```
 M app.js        modified, not staged
M  login.js      modified, staged
A  new.js        new file, staged
AM both.js       new file staged, then edited again
?? notes.txt     untracked
```

{{exercise:s05-git-basics-commits-status-reader}}

{{check:s05-git-basics-commits-quiz:q2}}

## Concept 3: Choose what goes into a commit

A good commit is **small and focused**. It has one idea. Its message says what changed and why, for example "Fix rounding of order total with discounts", not "update". So stage files by **name**. `git add .` means "everything" and is how experiments, secrets and generated files sneak into history.

```diagram
 changed:  a.txt (fix)   b.txt (new test)   c.txt (experiment)

 git add a.txt b.txt     ->  commit has a + b, c stays in your room
 git add .               ->  commit has a + b + c   (oops)
 already added c.txt?   ->  git restore --staged c.txt   (back out, edits kept)
```

{{exercise:s05-git-basics-commits-plan}}

{{check:s05-git-basics-commits-quiz:q3}}

## Debug mission

{{exercise:s05-git-basics-commits-oops-debug}}

## Boss challenge

{{exercise:s05-git-basics-commits-boss}}

## Check yourself

{{check:s05-git-basics-commits-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "What is the staging area for?" A good answer: it lets you build a commit on purpose. You choose which changes belong together, even parts of files, instead of committing everything at once. That keeps history easy to read. It also makes reviews and undoing changes easier.

## What you just unlocked

You can describe the three places, read a status screen, and plan a commit with the right files. Next: **remotes and .gitignore**, working with copies of a repository and keeping junk out of it.
