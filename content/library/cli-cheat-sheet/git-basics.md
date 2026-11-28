---
title: Git basics used in the course
tags: git, status, add, commit, branch, switch, merge, log, diff
---
Purpose: the Git commands for a safe daily flow.

| Command | What it does |
|---|---|
| `git status` | Show changed files and the current branch. |
| `git diff` | Show changes not yet staged. |
| `git add <file>` | Stage a file for the next commit. |
| `git commit -m "message"` | Save the staged changes as one commit. |
| `git log --oneline -10` | Show the last 10 commits, one line each. |
| `git branch` | List branches. |
| `git switch <name>` | Move to a branch. |
| `git switch -c <name>` | Create a branch and move to it. |
| `git merge <name>` | Bring the changes of branch `<name>` into the current branch. |

A small flow:

```bash
git switch -c add-login-test
git status
git add tests/login.spec.ts
git commit -m "Add login test"
git switch main
git merge add-login-test
```

Habits:
- Run `git status` before every `add` and `commit`.
- Add files by name. Do not add `node_modules`, reports, or secrets. Put them in `.gitignore`.
- Write commit messages that say what changed.

In plain English: a commit is a saved step you can go back to. A branch is a side path for one piece of work.

Common mistake: `git add .` without looking. It can add test results, reports or `.env` files.

See lesson s05-git-basics-commits, lesson s05-git-branches-merges and lesson s05-git-safe-commits.
