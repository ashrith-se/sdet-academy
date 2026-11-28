---
title: Git - merge conflict, detached HEAD, rejected push
tags: error, git, merge conflict, detached HEAD, push, non-fast-forward
---
Purpose: understand three Git messages and what to do.

1. Merge conflict. Real output from `git merge x` when both branches changed the same line:

```text
CONFLICT (content): Merge conflict in f.txt
Automatic merge failed; fix conflicts and then commit the result.
```
The file now holds markers:

```text
<<<<<<< HEAD
c
=======
b
>>>>>>> x
```
Above `=======` is your version. Below it is the other branch. Edit the file to the text you want, delete all three marker lines, then `git add f.txt` and `git commit`. To go back, use `git merge --abort`. Search the project for `<<<<<<<` before you commit.

2. Detached HEAD. You are on a commit, not on a branch (for example after `git checkout <commit>`). Git warns about it. New commits can be lost. To keep work, make a branch: `git switch -c my-branch`. To leave, `git switch main`. The wording can differ slightly between versions.

3. Rejected push, non-fast-forward. The remote has commits you do not have. The message starts with `! [rejected]` and mentions `fetch first` or `non-fast-forward`. Run `git pull --no-rebase` to merge, or `git pull --rebase` to rebase. You can also run `git fetch` and then merge or rebase by hand. A plain `git pull` stops with "Need to specify how to reconcile divergent branches" until you choose one of these. Fix any conflicts, then push again. Do not use `--force` on a shared branch.

In plain English: Git stops when it cannot choose for you. It asks you to decide, or to catch up with the others first.

Lessons: s05-git-branches-merges, s05-git-remotes-gitignore, s05-git-safe-commits.
