> **Mission:** By the end you can explain clone, fetch, pull and push, read `git status` to see if you are ahead, behind or diverged, and write a `.gitignore`.

**Hook:** A new teammate clones the project, and the tests will not even start. The repo is 900 MB because someone committed `node_modules`. A saved login file with a real session token also sits in the history. A five-line `.gitignore` would have prevented both. This lesson is about sharing work safely.

> **Practised through scenarios:** as in the previous lesson, the academy does not run real Git for you. You will classify situations and write patterns that a checker applies. Try the commands in your own throwaway folders too; all commands below are safe and were checked with Git 2.55.

## Concept 1: Remotes, a repository copied somewhere else

A **remote** is another copy of the same repository, usually on a server (GitHub, a organization server). Yours is typically named `origin`. Four commands move work between copies:

```diagram
   YOUR COMPUTER                              THE REMOTE (origin)
 +-------------------+     git clone  <------  +----------------+
 | working tree      |     (first copy)        |                |
 | local branch main |     git push   ------>  |  main          |
 | origin/main (a    |     git fetch  <------  |                |
 |   remembered copy)|     git pull = fetch + merge             |
 +-------------------+                         +----------------+
```

| Command | Meaning |
|---|---|
| `git clone <url>` | make a full local copy, with history |
| `git fetch` | download what is new; does NOT change your files |
| `git pull` | `fetch` plus merge into your current branch |
| `git push` | upload your new commits |

> **Analogy:** A shared recipe book. `clone` photocopies the whole book. `fetch` checks the library for new pages but leaves your copy alone. `pull` glues those pages into your copy. `push` hands your new pages to the library.

**Try it without any account** (a folder can act as the remote). In an empty practice folder:

```
git init -q --bare -b main remote.git
git clone remote.git my-copy
```
Expected: a warning "You appear to have cloned an empty repository." That is normal: nothing was pushed yet. Make a commit in `my-copy`. Then run this.

```
git push -u origin main
```
You will see output like this.
```
To ../remote.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```
A teammate then pushes from another clone. In your copy, run this.

```
git fetch
git status
```
```
From ../remote
   fc30083..8c42c72  main       -> origin/main
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean
```
and `git pull` brings the commit in (`Fast-forward` in the output).

The status sentence has four forms:
- **Up to date**: nothing to do.
- **Ahead**: you have extra commits, so run `git push`.
- **Behind**: they have extra commits, so run `git pull`.
- **Diverged**: both sides have new commits. Pull first, fix any conflicts, then push.


{{exercise:s05-git-remotes-gitignore-sync}}

{{check:s05-git-remotes-gitignore-quiz:q2}}

## Concept 2: .gitignore, the "do not pack" list

Some files should never enter the repository:

- **Dependencies**: `node_modules/` (anyone can recreate it with `npm install`).
- **Generated output**: `dist/`, `test-results/`, `playwright-report/`, logs.
- **Secrets and local state**: `.env`, saved login files (`auth/state.json`).

A file named `.gitignore` in the repository root lists patterns:

```
node_modules/
*.log
.env
dist/
```

Rules in short:

- `*` matches any characters except `/`.
- A pattern without a slash matches at any depth.
- A trailing `/` means folders only.
- A slash in the middle, or a leading `/`, means the top of the repository only.
- `!` puts a file back in (re-includes it).
- The **last matching** pattern wins.
- A file inside an ignored folder cannot be put back.

```diagram
 *.log           debug.log   logs/today.log      (any depth)
 /dist/          dist/a.js                       (root only; src/dist/ is kept)
 *.log           important.log  -> ignored...
 !important.log  ...unless this comes AFTER it    (last match wins)
```

Check it with real Git: `git status --short` should not list ignored files. With the practice folder:

```
printf 'node_modules/\n*.log\n.env\n' > .gitignore
git status --short
```
After creating `node_modules/a.js`, `debug.log` and `.env`, only `?? .gitignore` shows.

> **Common mistake:** Adding a file to `.gitignore` after it was already committed. Git keeps tracking tracked files. Use `git rm --cached <file>` to stop tracking it (your local copy stays), commit, and if it held a secret, treat it as leaked.

{{exercise:s05-git-remotes-gitignore-patterns}}

{{check:s05-git-remotes-gitignore-quiz:q5}}

## Debug mission

{{exercise:s05-git-remotes-gitignore-order-debug}}

## Boss challenge

Be the engine: decide for any path whether Git would ignore it.

{{exercise:s05-git-remotes-gitignore-matcher-boss}}

## Check yourself

{{check:s05-git-remotes-gitignore-quiz:q4}}

Then finish the quiz below.

> **Interview connection:** "What goes in .gitignore for a test automation project?" A good answer: ignore node_modules, reports, test results and local environment files. Also ignore saved login state and editor files. Commit lock files and config. Bonus: ignoring does not untrack already-committed files.

## What you just unlocked

You understand how copies of a repository stay in sync and how to keep junk and secrets out. Next: **branches, merges and conflicts**, working in parallel without stepping on each other.
