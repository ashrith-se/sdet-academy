> **Mission:** By the end you can save one login file for each role. You can reuse each file in its own project or fixture. You can say what the academy cannot keep between runs.

**Time:** about 18 minutes. **Needs:** the lessons on storage state and on roles and sessions.

## Hook

A shop has two kinds of people: normal users and admins. A team wrote 60 tests. Every test signs in on the login page first. The suite takes 20 minutes. A teammate says: "Sign in once for each role. Save it. Reuse it."

This lesson shows how to do that for two roles at the same time.

## Code you will see

| You see | It means |
|---|---|
| `storageState: 'auth/admin.json'` | Start with the cookies saved in this file. |
| `context.storageState({ path })` | Save the cookies of a context into a file. |
| `test.use({ ... })` | Change a setting for the tests in this file or group. |
| `` `auth/${role}.json` `` | A text with the value of `role` put inside. For `admin` it is `auth/admin.json`. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: one file for each role

You already know that a storage state file holds the cookies of a signed-in person. A person with the role `user` and a person with the role `admin` have different cookies. So each role needs its own file.

```diagram
   sign in as user   --save-->  playwright/.auth/user.json
   sign in as admin  --save-->  playwright/.auth/admin.json
```

The setup step runs once. Each test then starts from the file of its role. It does not use the login page.

If two roles write to the same file, the last one wins. All tests then run as the same person. That is a quiet bug. The tests may pass, but they test the wrong role.

> **Analogy:** Two wristbands for a theme park. One says "visitor", the other says "staff". You keep them in two separate boxes. If you put both in one box, you grab the wrong one.

In plain English: one role, one file. Put the role in the file name.

{{check:s09-storage-state-per-role-quiz:q1}}

### Quick win

An admin project uses the file of the user. Fix the path.

{{exercise:s09-storage-state-per-role-config}}

## Concept 2: reuse the files in projects or in groups

There are two common ways to use the files.

**Way 1: one project for each role.** The config lists a project per role, and each project has its own `storageState`:

```js
projects: [
  { name: 'setup', testMatch: /auth\.setup\.js/ },
  { name: 'as-user', use: { storageState: 'playwright/.auth/user.json' }, dependencies: ['setup'] },
  { name: 'as-admin', use: { storageState: 'playwright/.auth/admin.json' }, dependencies: ['setup'] },
],
```

**Way 2: one group for each role inside a test file.** `test.use` sets the file for the tests in a group:

```js
test.describe('as admin', () => {
  test.use({ storageState: 'playwright/.auth/admin.json' });
  test('sees the table of users', async ({ page }) => { /* ... */ });
});
test.describe('as user', () => {
  test.use({ storageState: 'playwright/.auth/user.json' });
  test('is refused', async ({ page }) => { /* ... */ });
});
```

We ran this second way against a small local page. The admin group saw `admin`. The user group saw `user`.

Use way 1 when whole files belong to one role. Use way 2 when one file tests the same page for several roles.

In plain English: give each project or each group its own file.

{{check:s09-storage-state-per-role-quiz:q2}}

### Debug mission

After the setup step, tests for both roles run as the same person. Find out why.

{{exercise:s09-storage-state-per-role-overwrite}}

## Concept 3: what the academy can and cannot do

Be honest about the limits.

| Real project | In the academy |
|---|---|
| A setup project signs in once per run. | The academy runs one learner file. It has no setup project. |
| State files live in `playwright/.auth/`. | Files live in a temporary folder. The academy deletes it after the run. |
| The files stay on your disk between runs. | Nothing is kept between runs. Every run signs in again. |

So the academy teaches the idea in two parts. The exercise on the config object shows the structure of a real project. The exercise below does the setup and the reuse inside one file, with a **fixture**. A fixture is a helper that gives a test something it needs. This fixture signs in as both roles, saves two files and opens a page for the role you ask for.

```js
const page = await asRole('admin');   // a page that is already signed in as the admin
```

In a real project, a saved login also expires. When the session ends, the saved file stops working and the tests land on the login page. The fix is to run the setup step again. Never commit the files, because they hold real session cookies.

> **Common mistake:** Reusing a saved login for a test about login or logout. That test needs a clean start without any saved state.

In plain English: the idea is the same, but the academy keeps the files for one run only.

{{check:s09-storage-state-per-role-quiz:q3}}

## Mini boss

Finish a fixture that opens a page for each role from its saved file. Then check the admin page for both roles.

{{exercise:s09-storage-state-per-role-boss}}

## Check yourself

{{check:s09-storage-state-per-role-quiz:q4}}

The full quiz after this lesson has four questions.

> **Interview connection:** "How do you reuse authenticated state across roles?" A good answer: a setup project signs in once for each role and saves one file per role. Each project or group uses its file with `storageState`. The files stay out of Git. Tests of login itself do not use them.

## What you just unlocked

You can save and reuse a login for each role, and you know how the academy differs from a real project. Next you can look at emulation and network settings.
