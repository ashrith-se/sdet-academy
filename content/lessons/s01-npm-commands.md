> **Mission:** By the end you can predict what `npm install`, `npm uninstall`, `npm run` and `npx` do, read a version range such as `^1.4.0`, know when to avoid global installs, and react correctly when an install is blocked.

## Hook: the update that broke Friday

A colleague runs a harmless-looking update and the whole test suite goes red: a library jumped from version 1.9 to 2.0, and 2.0 changed how it works. Which part of `package.json` allowed that? Version ranges. The commands and ranges in this lesson are your steering wheel for dependencies.

**How this is practised:** you predict, in code, what each command does to a `package.json` (a scenario-based "npm simulator" that validates your understanding), and you read real transcripts. The academy never runs `npm install` for you from the browser, and on a managed laptop installs follow your organisation's policy. The exercises are the same knowledge in a safe form.

## Concept 1: installing and removing

All commands run in the project folder (the one with `package.json`). Safe, read-only helpers first: `npm ls` (what is installed), `npm outdated` (what has newer versions).

| Goal | Command | Effect |
|---|---|---|
| Install everything listed | `npm install` (or `npm i`) | reads package.json + lock, fills `node_modules` |
| Install exactly from the lock (CI) | `npm ci` | wipes node_modules, installs the lock, fails if out of sync |
| Add a runtime dependency | `npm install express` | writes `"express": "^x.y.z"` into `dependencies` |
| Add a dev dependency | `npm install --save-dev vitest` (or `-D`) | writes into `devDependencies` |
| Pin an exact version | `npm install -E vitest@3.0.5` | writes `"3.0.5"` without `^` |
| Remove | `npm uninstall express` | removes from package.json and node_modules |

**What happens during `npm install`** (in order):

```diagram
 1. read package.json (+ package-lock.json)
 2. work out exact versions for every package, including the
    packages THEY need (the dependency tree)
 3. download the packages from the registry (or reuse the local cache)
 4. check each download against an integrity hash from the lock
 5. unpack into node_modules/
 6. run packages' install scripts (a security-relevant step!)
 7. write/update package-lock.json
```

Step 6 is why "review your dependencies" matters: installing a package means running code from strangers on your computer. Fewer, well-known, actively maintained packages are safer, faster to install and easier to upgrade. Before you add one: do I really need it, is it maintained, who publishes it, what else does it pull in (`npm ls`)?

**Local vs global.** A *local* install goes into the project's `node_modules` and is recorded in `package.json`: everyone gets the same version. A *global* install (`-g`) puts a tool somewhere on your machine, outside the project. It is invisible to the project, can differ between people, and may need permissions you should not escalate. Prefer local.

{{exercise:s01-npm-commands-install}}

> **Common mistake:** Installing with `sudo` or "Run as administrator" to get rid of a permission error (`EACCES`). Never do that for npm: you would give strangers' install scripts full control. Fix the cause (use a project-local install, correct folder ownership) instead.

{{check:s01-npm-commands-quiz:q5}}

## Concept 2: scripts, `npm run` and `npx`

`"scripts"` are named shortcuts. Real `npm run` output from npm 11 for a script called `hello` that runs `node hello.js`:

```
> demo-pkg@1.0.0 hello
> node hello.js

hi from script
```

The first two lines are npm announcing *package@version script* and the command. For a script that does not exist:

```
npm error Missing script: "nope"
npm error
npm error To see a list of scripts, run:
npm error   npm run
```

Facts to know:

- `npm test` and `npm start` are shortcuts for `npm run test` / `npm run start`. Every other script needs `run`.
- `npm run` with no name lists the scripts.
- Hooks: if `pretest` or `posttest` exist, they run before and after `test`; the same for any `pre<name>` / `post<name>`.
- Extra arguments go after a double dash: `npm run test -- --headed` runs `playwright test --headed`.
- While a script runs, `node_modules/.bin` is on the PATH, so installed tools work without a global install.
- **`npx`** runs a package's command: `npx playwright test`. It prefers the local copy in `node_modules/.bin`; if the package is not installed, it may offer to download it temporarily, which is a download you should consciously approve. `npm` manages packages; `npx` executes them.

{{exercise:s01-npm-commands-run}}

{{check:s01-npm-commands-quiz:q1}}

{{check:s01-npm-commands-quiz:q2}}

## Concept 3: semantic versioning and ranges

Versions look like `MAJOR.MINOR.PATCH`, for example `1.4.2`:

- **PATCH** (1.4.**3**): bug fix, no new behaviour
- **MINOR** (1.**5**.0): new feature, still compatible
- **MAJOR** (**2**.0.0): may break existing code

> **Analogy:** An app on your phone. Patch = "fixed a crash". Minor = "added dark mode". Major = "redesigned everything, your old habits may not work".

In `package.json` a **range** says what is acceptable:

| Range | Allows | Meaning |
|---|---|---|
| `1.2.3` | 1.2.3 only | exact |
| `^1.2.3` | 1.2.3 up to (not including) 2.0.0 | minor and patch updates (npm's default) |
| `~1.2.3` | 1.2.3 up to (not including) 1.3.0 | patch updates only |
| `>=1.2.3` | anything newer | risky: includes new majors |
| `^0.2.3` | 0.2.3 up to (not including) 0.3.0 | for 0.x, the minor acts like a major |

The lock file then pins the single version chosen. Playwright is pinned **exactly** in this academy (`1.63.0`) because browsers and library versions must match.

Now a bug hunt: this range checker let a breaking release through.

{{exercise:s01-npm-commands-satisfies-debug}}

{{check:s01-npm-commands-quiz:q4}}

## Concept 4: when an install fails, and staying minimal

Typical failures and their meaning (read the line starting `npm error code`):

| Code / message | Meaning | Right reaction |
|---|---|---|
| `E404 Not Found` | the registry has no such package or version | check the spelling and the version |
| `ETIMEDOUT`, `ENOTFOUND`, `ECONNREFUSED` | the network, DNS or proxy blocks the registry | check connection and the **organization-approved proxy/registry settings**; ask IT |
| `407 Proxy Authentication Required`, `E403 Forbidden` | a proxy or registry policy refuses you | request access; do not look for a way around it |
| `SELF_SIGNED_CERT_IN_CHAIN`, `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | a organization TLS inspection certificate that npm does not trust | ask IT for the supported certificate configuration. **Never** turn certificate checking off |
| `EACCES`, `EPERM` | file permission problem | install locally in your own project folder; never use admin rights |

On a managed organization device, installation follows policy: only project-local npm packages from the approved registry mirror; no global installs, no admin elevation, no unreviewed code copied in. If you cannot install something, the honest answers are "use a built-in alternative (Node has `node:test`, `node:assert`, `fetch`)", "ask for approval", or "document what is blocked". The next lesson makes this concrete.

Now audit a project the way a careful lead does:

{{exercise:s01-npm-commands-boss}}

{{check:s01-npm-commands-quiz:q6}}

## Check yourself

Scripts, ranges, global installs and a blocked install.

## Interview connection

> **Interview connection:** "How do you keep dependencies safe and reproducible in a test framework?" A good answer: commit the lock file and use `npm ci` in CI; pin or tightly range critical tools (Playwright); keep the dependency list small and reviewed; separate dev from runtime dependencies; update deliberately with `npm outdated` and a green test run, and read changelogs of major updates; use `npm audit` as a signal but understand what it reports.

## What you just unlocked

You can predict npm commands, scripts and hooks, read version ranges, and respond calmly to install failures without bypassing controls. Next: a small story-style project that puts it all together.
