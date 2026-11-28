> **Mission:** By the end you can set up ESLint and Prettier rules for a team. You can fix a `package.json`. You can say what `^1.4.2` allows.

**Time:** about 18 minutes. **Needs:** `s12-framework-structure`.

## Code you will see

| You see | It means |
|---|---|
| `rules: { eqeqeq: 'error' }` | a list of rules. Each rule has a level |
| `'off'`, `'warn'`, `'error'` | the three levels of an ESLint rule |
| `"semi": true` | a Prettier option in a JSON file |
| `"^1.4.2"` | a version range (it allows some newer versions) |
| `npm ci` | install exactly what the lockfile says |

## Hook

Two teammates write the same test. One uses single quotes and four spaces. The other uses double quotes and tabs. Every pull request now shows 200 changed lines that mean nothing. A third teammate uses `==` in one test and it hides a real bug.

Two small tools fix both problems. A third topic, version control for packages, stops "it works on my computer".

## Concept 1: ESLint finds bugs, Prettier fixes layout

**ESLint** reads your code without running it. It reports likely bugs and bad habits. Example file `sample.js`:

```js
let counter = 1;
const unused = 2;
if (counter == 3) {
  console.log('step');
}
```

Run `npx eslint sample.js`. Expected output (the first line is the path of the file on your computer):

```
  1:5   warning  'counter' is never reassigned. Use 'const' instead  prefer-const
  2:7   error    'unused' is assigned a value but never used         no-unused-vars
  3:13  error    Expected '===' and instead saw '=='                 eqeqeq

✖ 3 problems (2 errors, 1 warning)
```

The rules and their levels come from a config file named `eslint.config.js`. It exports a list of objects:

```js
export default [
  {
    files: ['**/*.js'],
    rules: {
      eqeqeq: 'error',
      'no-unused-vars': 'error',
      'prefer-const': 'warn',
      'no-console': 'off',
    },
  },
];
```

Each rule has a **level**:

| Level | What happens |
|---|---|
| `'off'` | the rule is not checked |
| `'warn'` | a message is shown. The run still passes |
| `'error'` | a message is shown. The command exits with a failure |

`files` says which files the object applies to. `**/*.js` means every `.js` file in every folder.

**Prettier** is a different tool. It does not look for bugs. It rewrites the layout of your code the same way for everybody: spaces, quotes and line breaks. For example `const a = {b:1}` becomes `const a = { b: 1 };`. You set its options in a file such as `.prettierrc`:

```json
{ "printWidth": 100, "tabWidth": 2, "semi": true, "singleQuote": true }
```

The command `npx prettier --check .` lists files with a wrong layout. The command `npx prettier --write .` fixes them.

> **Analogy:** ESLint is a proof-reader who finds wrong facts. Prettier is a typesetter who makes every page look the same.

> **Common mistake:** asking ESLint to check spaces and quotes too. Then ESLint and Prettier argue. Let Prettier own the layout. Let ESLint own the bugs.

In plain English: ESLint finds mistakes. Prettier makes the code look the same.

{{exercise:s12-lint-format-dependencies-eslint-quick}}

{{check:s12-lint-format-dependencies-quiz:q1}}

## Concept 2: dependencies, devDependencies and the lockfile

A **dependency** is a package your project needs. The file `package.json` lists them in two groups.

```json
{
  "dependencies": { "dotenv": "16.4.5" },
  "devDependencies": { "@playwright/test": "1.63.0", "eslint": "^9.0.0" }
}
```

| Group | Use it for | Example |
|---|---|---|
| `dependencies` | packages needed to run the code | a library the app calls |
| `devDependencies` | packages only for building and testing | the test runner, ESLint, Prettier |

You add a package to the second group with `npm install --save-dev eslint`. A test project usually keeps the test runner in `devDependencies`.

The **lockfile** is `package-lock.json`. It records the exact version of every installed package. Two people with the same lockfile get the same packages. Commit it.

On your laptop use `npm install`. On a CI machine use `npm ci`. It installs exactly what the lockfile says, and it fails if `package.json` and the lockfile disagree.

> **Analogy:** `package.json` is a shopping list: "some flour". The lockfile is the receipt: "this bag, this brand, this weight".

In plain English: devDependencies are for building and testing. The lockfile fixes the exact versions.

{{check:s12-lint-format-dependencies-quiz:q2}}

## Concept 3: version ranges

A version has three numbers: **major**.**minor**.**patch**. Example: `1.4.2`. A patch is a small fix. A minor adds features. A major may break things.

A **range** says which versions npm may install:

| Written | Means | Allows (from 1.4.1, 1.4.2, 1.4.9, 1.9.0, 2.0.0) |
|---|---|---|
| `1.4.2` | exactly this version | 1.4.2 |
| `~1.4.2` | patch updates only | 1.4.2, 1.4.9 |
| `^1.4.2` | minor and patch updates | 1.4.2, 1.4.9, 1.9.0 |
| `*` or `latest` | anything | every version |

```diagram
 1.4.1   1.4.2   1.4.9   1.9.0   2.0.0
           |------ ~1.4.2 ------|
           |----------- ^1.4.2 -----------|
           =1.4.2 only
```

The caret `^` is the default when you run `npm install`. Words such as `latest` and `*` are risky in a test project. A new major version may break your tests on a day you did not change anything.

> **Common mistake:** `"typescript": "latest"`. The lockfile hides the problem on your computer. A new teammate or a CI machine without a lockfile gets a different version.

In plain English: pin versions you depend on, and keep the lockfile.

{{check:s12-lint-format-dependencies-quiz:q3}}

## Debug mission

A new teammate cannot run the tests. Three things are wrong in `package.json`.

{{exercise:s12-lint-format-dependencies-package-debug}}

The causes: a spelling mistake in a script (`playwrite`), a test tool in the wrong group, and a floating version (`latest`). None of them showed on the first computer, because a lockfile and installed files hid them.

## Concept 4: fixtures and dependency management in one picture

The earlier lesson showed that a fixture hands a ready tool to a test. This lesson shows the other half, the packages. Both ideas have one rule: **declare what you need. Do not hide it.**

```diagram
 package.json  --declares-->  packages (versions fixed by the lockfile)
 fixtures      --declare-->   tools a test needs (page, api, user)
 test          --asks for-->  the tools it needs, by name
```

A test that asks for `api` in its parameters gets one. A project that lists `eslint` in `devDependencies` gets one. Nothing is a secret global.

In plain English: say what you need in one place, and let the tool give it to you.

{{check:s12-lint-format-dependencies-quiz:q4}}

## Boss challenge

Write the team Prettier config from five rules. Then say what four version ranges allow, and name the lockfile and the CI install command.

{{exercise:s12-lint-format-dependencies-style-boss}}

## Check yourself

{{check:s12-lint-format-dependencies-quiz:q5}}

> **Interview connection:** "How do you keep a team's code consistent?" A good answer: ESLint for bugs, Prettier for layout, both run in CI. "What is the difference between dependencies and devDependencies?" A good answer: run-time packages against build and test packages. Mention the lockfile and `npm ci`.

## What you just unlocked

You can set rule levels, a format config and a clean `package.json`. Next: review a whole framework and explain it.
