> **Mission:** By the end you can check a staged change for secrets, saved logins and huge files, and say what to do if a secret gets in.

**Hook:** A tester pushes a branch with a helpful saved login file, `auth/state.json`, so teammates can skip logging in. The file contains a working session token. Within an hour a bot scanning public repositories has found it. This is not a movie plot; it happens to real teams every week. Your habit of reading what you stage is the cheapest security tool there is.

> **Practised through scenarios:** as before, no real shell is given to the browser. You analyse diffs and file lists in code and plan the recovery steps. All secrets in this lesson are synthetic. Commands shown were verified in a throwaway folder with Git 2.55.

## Concept 1: What must never be committed

| Category | Examples | Why |
|---|---|---|
| **Credentials** | `.env`, API keys, tokens, passwords, `*.pem`, `*.key` | anyone with repository access gets them; history keeps them forever |
| **Saved sessions** | `auth/state.json`, cookies exports | they are logins in file form |
| **Generated artifacts** | `node_modules/`, `dist/`, `test-results/`, `playwright-report/`, logs | recreated by tools; they bloat the repository and may contain secrets (traces record requests and storage) |
| **Large binaries** | videos, database dumps | slow every clone forever |
| **Personal drafts** | `todo-draft.md`, scratch files | noise and sometimes private |

What SHOULD be committed:
- source code, tests and config.
- `package.json` **and** the lock file.
- a template like `.env.example`, which lists variable names with fake values.

> **Analogy:** A repository is a glass-walled archive that remembers everything. Whatever you put in, someone can read it, including years later. You would not tape your house key to the glass.

For test automation, the safe pattern is: **synthetic test accounts**, credentials read from environment variables (`process.env.PASSWORD`), `.env` ignored, `.env.example` committed.

{{exercise:s05-git-safe-commits-unsafe-files}}

{{check:s05-git-safe-commits-quiz:q2}}

## Concept 2: Read the diff before you commit

Run two commands before every commit:

```
git status --short
git diff --staged
```
The first lists what is staged. The second shows every added (`+`) and removed (`-`) line. Look for three things:
- names like `password`, `token`, `secret` or `api_key` with a long real value.
- the text `-----BEGIN PRIVATE KEY-----`.
- files you did not mean to include.

```diagram
 +  apiKey: 'FAKE-sk_live_51Habcdef0123456789',   <- STOP: literal secret
 +  password: process.env.PASSWORD,               <- fine: reads the environment
 +  timeoutMs: 5000,                              <- fine
 +API_KEY=<your-key-here>                         <- fine: placeholder
 -  token: 'oldoldoldtoken1',                     <- being removed: good (but still in history)
```

{{exercise:s05-git-safe-commits-spot-secrets}}

{{check:s05-git-safe-commits-quiz:q6}}

> **Common mistake:** Thinking "I'll delete it in the next commit". History keeps the old commit, and the old commit contains the secret.

## Concept 3: If a secret escapes

Here is a real transcript of the safe cleanup commands in a practice folder. The fake key lives in `.env`:

```
git rm --cached .env
echo ".env" > .gitignore
git add .gitignore
git status --short
```
```
rm '.env'
D  .env
A  .gitignore
```
After `git commit -m "Stop tracking .env"` the file still exists in your folder. It was only removed from tracking. But `git show HEAD~1:.env` still prints the old line. **History keeps it**. That is why the order of recovery is:

1. **Rotate** the secret (revoke and replace). This is what actually protects you.
2. Stop tracking and ignore the file; commit and push the fix.
3. Tell your team or security contact.
4. Rewriting history (and force-pushing) is a team decision, rarely needed once the secret is rotated, and dangerous on shared branches.

{{check:s05-git-safe-commits-quiz:q1}}

## Debug mission

{{exercise:s05-git-safe-commits-leak-debug}}

## Boss challenge

Automate the habit: a guard that stops an unsafe commit before it exists.

{{exercise:s05-git-safe-commits-guard-boss}}

## Check yourself

{{check:s05-git-safe-commits-quiz:q4}}

Then finish the quiz below.

> **Interview connection:** "What would you do if you found a password in the repository?" A good answer: treat the password as stolen and change it first. Remove the file from tracking and add ignore rules. Tell the owner or the security team. Then add protection, such as templates, environment variables, secret scanning or a pre-commit check. Mention that deleting the file does not remove history.

## What you just unlocked

You can keep secrets and junk out of repositories, review a diff like a security reviewer, and respond to a leak calmly. That completes the Git foundations: **repository, staging, commits, remotes, ignore rules, branches, merges, conflicts and safe commits**.
