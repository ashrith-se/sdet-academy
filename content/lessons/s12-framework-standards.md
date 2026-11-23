> **Mission:** By the end you can name the rules of a tidy framework. You can say what ESLint and Prettier do. You can keep secrets out of code.

**Time:** about 16 minutes. **Needs:** `s12-framework-structure`.

## Code you will see

| You see | It means |
|---|---|
| `'pages'` | a text. Folder names are texts here. |
| `path.startsWith('tests/')` | true when the text begins with `tests/` |
| `path.endsWith('.spec.ts')` | true when the text ends with `.spec.ts` |
| `!` | not. `!x` is true when `x` is false. |
| `&&` and `\|\|` | and, or |
| `list.push(item)` | adds `item` to the end of `list` |

## Hook

Two teammates name their files `Login.test.ts`, `loginTests.ts` and `login_spec.ts`. A third commits a `.env` file with a real password. Nobody breaks a rule on purpose. There were just no rules.

A framework needs written standards. Then a tool can check them, so people do not have to.

## Concept 1: test organisation and the folder plan

You saw the folders in the last lesson. Now the **home** of each file matters. Tests in `tests/`. Page objects in `pages/`. Data in `data/`. Settings in `config/`.

**Test organisation** means grouping tests so you can find and run them. Group by feature (login, cart, orders). Use a short **tag** in the title for a group you want to run alone, such as `@smoke` for the few checks that must always work.

In plain English: every file has one home, and tests are grouped by feature.

{{exercise:s12-framework-standards-quick}}

{{check:s12-framework-standards-quiz:q1}}

## Concept 2: naming and coding standards

A **standard** is a rule that everybody follows. Here are four that cost nothing:

| Thing | Rule | Example |
|---|---|---|
| Test file | lower case, dashes, ends `.spec.ts` | `login-with-wrong-password.spec.ts` |
| Page object | PascalCase, ends `Page` | `LoginPage.ts` |
| Test title | says the behaviour | `shows an error for a wrong password` |
| Helper | a verb | `makeUser`, `assertCount` |

Bad names: `test1.ts`, `doStuff()`, `helper2.ts`.

> **Analogy:** road signs. Everybody follows the same shapes and colours, so nobody has to think.

Another standard: tests do not depend on each other. Each test sets up its own data. Standards also cover how you write code: short functions, no copied code, no `any` in TypeScript.

In plain English: agree on names and rules once. Then every file looks familiar.

## Debug mission

A helper makes file names from titles. It works for two words and breaks for more.

{{exercise:s12-framework-standards-debug}}

The cause: `replace(' ', '-')` changes only the first space. Use `replaceAll`.

{{check:s12-framework-standards-quiz:q2}}

## Concept 3: tools that check for you (ESLint and Prettier), and secrets

**ESLint** reads your code and reports problems. Example: a Promise with no `await`. **Prettier** is a formatter. It rewrites the code in one fixed style, so nobody argues about spaces and quotes. Teams run both before each commit and in the build.

```diagram
  you write code --> Prettier fixes the style --> ESLint finds mistakes
                                                    |
                                          problems? fix, then commit
```

**Configuration** is the settings of a run, such as the base URL. **Secrets** are values that give access, such as a password. Keep them apart:

| | Config | Secret |
|---|---|---|
| Example | base URL, timeouts | password, API key |
| In git? | yes | **never** |
| Where | `config/` file | `.env` file (git ignores it), or the secret store of the build server |

A `.env.example` file lists the names without values, so a new teammate knows what to set.

In plain English: tools check style and mistakes. Settings go in git. Secrets stay out.

{{check:s12-framework-standards-quiz:q3}}

## Mini boss

You write three rules of a tiny project checker. A real team would put such rules in ESLint or in the build. The idea is the same.

{{exercise:s12-framework-standards-boss}}

## Concept 4: documentation, onboarding and the small framework

**Documentation** for a framework can be short. A good `README.md` answers five questions: What is this? How do I install it? How do I run the tests? What do I set (the `.env` names)? Where do I add a new test?

**Onboarding** means helping a new teammate start. A good README plus a checked structure lets Lena in the Hook run her first test in an hour.

Put the lessons together. A **small reusable framework** has:

- page objects and components (`pages/`)
- tests grouped by feature (`tests/`)
- fixtures that give each test its tools (`fixtures/`)
- helpers for logging and custom checks (`utils/`)
- an API service class (`api/`)
- data factories (`data/`)
- config per environment and secrets in `.env` (`config/`)
- ESLint, Prettier and a README

**Honest note:** the academy runs one learner file at a time. So this lesson checks the pieces, such as the folder plan, names and rules. You do not build all folders in one exercise. The Phase 6 project puts the whole framework together.

In plain English: a small framework is the parts you already know, in the right folders, with a README.

## Check yourself

{{check:s12-framework-standards-quiz:q4}}

> **Interview connection:** "What goes into a good test framework?" A good answer lists folders, naming rules, fixtures, a logger, config and secrets kept apart, lint and format tools, and a README. Say that tools enforce standards, so reviews can focus on ideas. Add one honest limit: do not build more framework than the project needs.

## What you just unlocked

You can describe and check the standards of a framework. Next: reviewing a framework that has problems, and explaining your choices.
