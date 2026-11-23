> **Mission:** By the end you can read a project's Playwright version, name the files a new project creates, and explain why browser downloads need approval.

**Time:** about 15 minutes. **Needs:** `s06-what-is-playwright` and the npm lessons from Stage 1.

**Practised with scenarios.** The academy never gives you a real terminal and never installs anything. So you will read commands and output, and you will fix small files. That is honest practice for what you will do on your own machine.

## Hook

Sam joins a team on Monday. Sam clones the project and runs the tests. A red error appears: "Executable doesn't exist".

Nothing is wrong with the test code. A browser is missing on Sam's machine. By the end of this lesson you will know how to read that error and what to do next.

## Code you will see

| You will see | It means |
|---|---|
| `'text'` | text, always inside quotes |
| `{ key: value }` | an object: named values in curly braces |
| `export const x = ...` | a value the check reads from your file |
| `// ...` | a comment: a note that is not run |

## Concept 1: version awareness

Run this command in a terminal. It prints the Playwright version that your project uses.

```text
npx playwright --version
```

Expected output:

```text
Version 1.63.0
```

**npx** runs a program that lives in your project. The version comes from your `package.json` file. This academy **pins** the version. To pin means to write one exact number, with no `^` sign.

```json
"devDependencies": { "@playwright/test": "1.63.0" }
```

Why pin? Each Playwright version needs browser builds made for it. If a teammate gets a newer version, the browsers no longer match. Then tests fail for a reason that has nothing to do with your code.

> **Analogy:** a key and a lock. A new key will not open an old lock. The browser build is the lock. The Playwright version is the key.

In plain English: write down one exact Playwright version, and check it with `--version`.

{{check:s06-install-project-setup-quiz:q1}}

{{exercise:s06-install-project-setup-version}}

## Concept 2: install and verify, only where it is approved

On a new machine, a project is made with a command like this one:

```text
npm init playwright@latest
```

This command asks you questions. Then it downloads packages and browsers. A managed computer often has rules about downloads. So you must **ask for approval first**. Never try to get around a rule.

After the install, you check it with commands that only read files:

```text
npx playwright --version
npm ls @playwright/test
```

Expected output of the second command, shortened:

```text
shop-tests@1.0.0
`-- @playwright/test@1.63.0
```

> **Common mistake:** running an install command to "see what happens". Installs change the machine. Use the safe read-only commands first.

In plain English: check first with read-only commands. Install only after you have approval.

{{check:s06-install-project-setup-quiz:q5}}

## Concept 3: browsers and where they live

Playwright keeps its browsers in a **cache folder**. A cache is a folder where files are stored so they do not have to be downloaded again. On Windows, it is under `%LOCALAPPDATA%\ms-playwright`.

The download command is:

```text
npx playwright install chromium
```

It downloads the Chromium build for your Playwright version. This is a download, so it needs approval.

If the cache has no matching build, a test run stops with this message:

```text
Error: browserType.launch: Executable doesn't exist at ...
Please run the following command to download new browsers:
    npx playwright install
```

Read it slowly. "Executable" means a program. The browser program is missing. The test code is fine.

In plain English: the browser must match the Playwright version, and downloading it needs approval.

{{check:s06-install-project-setup-quiz:q2}}

## Debug mission

A teammate saw the message above and made a guess. The guess is wrong. In the file, change the cause and the safe next step.

{{exercise:s06-install-project-setup-debug}}

## Concept 4: the files a new project creates

A new project usually has these items:

```diagram
 shop-tests/
 +-- package.json          packages and scripts
 +-- playwright.config.ts  settings for all tests
 +-- tests/                your test files
 |    +-- example.spec.ts  a sample test
 +-- node_modules/         installed packages (not kept in Git)
 +-- playwright-report/    HTML report (made after a run)
 +-- test-results/         screenshots and traces (made after a run)
```

The last three are made on your machine. They are listed in `.gitignore`, so they stay out of Git. The first three are part of your project.

In plain English: config and tests are yours to keep. Reports and results are made by each run.

{{check:s06-install-project-setup-quiz:q3}}

{{check:s06-install-project-setup-quiz:q4}}

## Mini boss

Label five items, and choose which command needs approval.

{{exercise:s06-install-project-setup-boss}}

> **Interview connection:** "A new teammate cannot run the tests. What do you check?" A good answer is in order. Check the Node version. Then the Playwright version with `--version`. Then whether the matching browsers exist. Say that you would ask before any download.

## What you just unlocked

You can read a Playwright version and a project folder, and you know that browser downloads need approval. Next you will read the config file and learn how tests are found.
