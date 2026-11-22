> **Mission:** By the end you can explain what npm is, read every important part of a `package.json`, tell runtime dependencies from dev dependencies, and say what `package-lock.json` and `node_modules` are for.

## Hook: "just install Playwright"

Your lead says: "clone the repo, run npm install, and you are ready." Behind that one sentence are thousands of files written by hundreds of strangers, downloaded from a public library, pinned to exact versions, and stored in a folder you never touch. Understanding what is in that sentence lets you fix a broken setup instead of fearing it.

**How this is practised:** the academy does not run real `npm install` from your browser page (no downloading code from the internet on your behalf, and your organization device may not allow it). You will build and repair real `package.json` objects, run checks against them, and read command transcripts. That teaches the exact same understanding. Real installs happen on your own machine, where policy allows.

## Concept 1: npm, packages and dependencies

A **package** is a folder of reusable code with a `package.json` that describes it: for example `@playwright/test` or `express`. A **dependency** is a package that your project needs. **npm** has three meanings, and it helps to separate them:

1. the **registry**: a huge online library of packages;
2. the **command-line tool** `npm`: downloads packages from the registry and runs project scripts;
3. the organization that runs it.

npm is **not** Node.js. Node runs JavaScript; npm is a separate tool that arrives together with Node. Check both (read-only commands):

```
node --version     ->  v24.22.1
npm --version      ->  11.19.1      (your numbers may differ slightly)
```

> **Analogy:** Node.js is your kitchen. npm is the delivery service that brings ingredients (packages) from a giant warehouse (the registry). `package.json` is your shopping list, `package-lock.json` the receipt with exact product codes, and `node_modules` the pantry where the ingredients are stored.

```diagram
   npm registry (online library)
          |  npm install   (reads the list, downloads)
          v
 +-----------------------------------------+
 | your project folder                     |
 |  package.json       <- the shopping list|
 |  package-lock.json  <- the exact receipt|
 |  node_modules/      <- the pantry       |
 |  tests/ src/ ...    <- your own code    |
 +-----------------------------------------+
```

Package names follow rules: lowercase, no spaces, no leading dot or underscore, URL-safe characters, and an optional scope `@scope/name` (for example `@playwright/test`).

{{exercise:s01-npm-concepts-name}}

{{check:s01-npm-concepts-quiz:q1}}

## Concept 2: anatomy of package.json

`package.json` is JSON (you just learned that) with a standard set of fields. `npm init -y` creates one with defaults. This is real output from npm 11:

```json
{
  "name": "demo-pkg",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs"
}
```

| Field | Purpose |
|---|---|
| `name`, `version` | identity of the package (`major.minor.patch`) |
| `private` | `true` makes `npm publish` refuse: use it for projects that are not libraries |
| `type` | `"module"` = ES modules (`import`), `"commonjs"` = `require` |
| `main` | entry file when others import your package (libraries) |
| `scripts` | named commands you run with `npm run <name>` |
| `dependencies` | packages needed when the project **runs** |
| `devDependencies` | packages needed only to **develop and test** (Playwright, TypeScript, linters) |
| `engines` | which Node versions are supported |

Notice the generated `test` script: it just prints an error and exits with code 1. A fresh project is intentionally "failing" until you write a real test.

{{exercise:s01-npm-concepts-deps}}

Now a project that went wrong. Repair it:

{{exercise:s01-npm-concepts-repair-debug}}

> **Common mistake:** Putting everything in `dependencies`. For an SDET project almost everything is a dev dependency: nothing from the test project ships to customers. The distinction matters when installing for production (`npm install --omit=dev`) and keeps images small.

{{check:s01-npm-concepts-quiz:q3}}

## Concept 3: package-lock.json and node_modules

- **`package.json`** declares *ranges*: "any 1.x version at or above 1.2.0" (`^1.2.0`).
- **`package-lock.json`** records the **exact version of every package** that npm actually installed, including packages your dependencies need (**transitive** dependencies). That gives **reproducibility**: your machine, your colleague's machine and the CI server install identical code. Commit it to Git.
- **`node_modules/`** is where the installed packages live. It is generated, huge, and never committed (`.gitignore`). If it is damaged, delete it and run `npm install` again.

`npm install` reads `package.json`, **may update** the lock, and fills `node_modules`. `npm ci` ("clean install", used in CI) deletes `node_modules` and installs **exactly** what the lock says; it errors out when lock and `package.json` disagree.

> **Common mistake:** Editing `package.json` by hand to add a dependency but not running `npm install`. The lock then lags behind and `npm ci` fails in CI with a message about the lock file being out of sync. Write the checker that notices:

{{exercise:s01-npm-concepts-boss}}

{{check:s01-npm-concepts-quiz:q2}}

## Check yourself

Quiz time: roles of the three files and folders, and `npm init -y`.

## Interview connection

> **Interview connection:** "What is the difference between `dependencies` and `devDependencies`, and between `npm install` and `npm ci`?" A good answer: runtime versus development-only packages; `npm ci` is strict, fast and reproducible (requires a lock, wipes node_modules, fails on mismatch) and is the right command in CI, while `npm install` can modify the lock and is what you use when changing dependencies.

## What you just unlocked

You can read a `package.json`, classify dependencies, validate names and reason about the lock file and `node_modules`. Next: the npm commands themselves, scripts, versions and what to do when an install is not possible.
