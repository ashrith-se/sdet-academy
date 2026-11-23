> **Mission:** By the end you can save a signed-in state to a file, reuse it in a new context, explain setup projects, and keep the file out of Git.

**Time:** about 17 minutes. **Needs:** `s09-auth-ui-api-login`.

## Hook

Your suite has 200 tests. Every one signs in first. The server limits logins, so tests start to fail at random. A teammate says: "Log in one time. Save the result. Let all tests start from it." That is **storage state**.

## Code you will see

| Code | Plain meaning |
|---|---|
| `context.storageState({ path })` | save cookies and local storage of the context to a file |
| `browser.newContext({ storageState: file })` | start a context from that file |
| `projects: [ ... ]` | a list in the config; each entry is a project |
| `dependencies: ['setup']` | run the project called `setup` first |
| `.gitignore` | a text file that tells Git which files to skip |

## Concept 1: Save and reuse the state

**Storage state** is a small JSON file. It holds the cookies and the localStorage of a context. You make it once and load it many times.

```js
// step 1: log in, then save
await context.request.post('/api/login', { data: { email, password } });
await context.storageState({ path: 'auth/user.json' });

// step 2: a new context starts from the file
const userContext = await browser.newContext({ storageState: 'auth/user.json' });
```

Result: the new context is already signed in. The first page it opens shows `Signed in as user@example.test`.

Order matters. Save the state AFTER the login. A file saved too early holds nothing.

> **Analogy:** Storage state is a wristband from a festival gate. You show your ticket once. After that, every stage accepts the wristband.

```diagram
  login once ---> auth/user.json ---> context 1 (signed in)
                                 ---> context 2 (signed in)
                                 ---> context 3 (signed in)
```

{{check:s09-auth-storage-state-quiz:q1}}

{{exercise:s09-auth-storage-state-save-state}}

{{check:s09-auth-storage-state-quiz:q2}}

In plain English: log in once, save the wristband, then reuse it.

## Concept 2: Setup projects and dependencies

In a real project the login step is its own **project**. A project is a named group of tests in the config. The `setup` project logs in and saves the file. The test project lists it in `dependencies`.

```js
// playwright.config.js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.js/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});
```

And the setup file:

```js
// auth.setup.js
import { test as setup } from '@playwright/test';

setup('log in once', async ({ page }) => {
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

Playwright runs `setup` first. If it fails, the `chromium` project is skipped, and the report shows why.

**Honest note:** the academy runs one test file in one project. It cannot run a full config with a setup project. So the exercise above does the setup and the reuse inside one test, and the exercise below checks the config object. The idea is the same.

> **Common mistake:** a typo in the name of a dependency. Playwright stops with `Project 'chromium' depends on unknown project 'setpu'`.

{{check:s09-auth-storage-state-quiz:q3}}

{{exercise:s09-auth-storage-state-setup-config}}

In plain English: a setup project is a first step that other projects wait for.

## Concept 3: Keep the state file secret

A state file holds a real **session cookie**. A session cookie works like a password that lasts a while. Anyone who has the file can act as that user.

Three rules:

1. **Never commit it.** Put the folder in `.gitignore`.
2. **Keep it in a temporary or ignored folder.** In this academy, files live in a temporary workspace that is deleted after each run.
3. **Treat it as a secret.** Do not paste it in chat, tickets or screenshots.

If a state file was committed by mistake, deleting it is not enough. Git remembers old versions. End the session on the server, and tell your team.

```diagram
  .gitignore:   playwright/.auth/
                 ^
                 the folder with user.json and admin.json
```

{{check:s09-auth-storage-state-quiz:q4}}

In plain English: a state file is a key. Keep keys out of Git.

## Mini boss

Add the right line to a `.gitignore` text. The academy checks that `auth/` files are skipped and that normal files are not.

{{exercise:s09-auth-storage-state-ignore}}

{{check:s09-auth-storage-state-quiz:q5}}

## Check yourself

The quiz has six questions.

> **Interview connection:** "How do you speed up login in a big suite?" A good answer: log in once in a setup project, save storage state per role, reuse it with `storageState`, and keep the files out of Git.

## What you just unlocked

You can save and reuse a login. Next you will use one saved state per role and test who may see what.
