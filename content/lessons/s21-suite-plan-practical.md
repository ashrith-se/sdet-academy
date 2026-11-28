> **Mission:** By the end you can plan one suite that covers several browsers, a phone, accessibility and visual checks. You can write it as a Playwright config. You can say which parts the academy can run.

**Time:** about 20 minutes. **Needs:** `s21-cross-browser-responsive`, `s21-a11y-wcag-tooling` and `s21-visual-regression`.

## Code you will see

| You see | It means |
|---|---|
| `projects: [ ... ]` | a list of named runs. Each run has its own settings |
| `...devices['Pixel 7']` | copy the settings of one phone |
| `grep: /@a11y/` | this project runs only tests whose title has `@a11y` |
| `test('title', { tag: '@a11y' }, ...)` | put a tag on a test |
| `--project=firefox` | run only the project named `firefox` |

## Hook

Your manager asks: "Is our shop tested on all browsers, on phones, and for accessibility?" You open the project. There are 300 tests. All of them run in one browser, on one screen size. You have no honest answer.

This lesson shows how to turn that question into a plan, and the plan into a config file.

## Concept 1: the suite plan

A **suite plan** is a table. It says what you check, where you run it and how often. Here is a plan for the practice shop.

| Layer | What it checks | Where it runs | When |
|---|---|---|---|
| Main tests | login, search, cart, checkout work | Chromium | every change |
| Cross-browser | the 5 most important tests work | Chromium, Firefox, WebKit | every night |
| Phone | the menu and layout on a small screen | a phone project (Pixel 7) | every change |
| Accessibility | keyboard, names and labels (tests tagged `@a11y`) | Chromium | every change |
| Visual | the page looks the same as the saved picture (tests tagged `@visual`) | ONE browser only | every night |

Why does the visual layer use one browser? A screenshot depends on the browser and the system. Each browser draws text a little differently. If you test visuals in three browsers, you need three sets of pictures. One browser keeps the pictures small in number and stable.

```diagram
 same tests (tests/*.spec.ts)
   |
   +-- project chromium       all tests
   +-- project firefox        important tests
   +-- project webkit         important tests
   +-- project mobile-chrome  phone layout tests
   +-- project a11y           tests tagged @a11y
   +-- project visual         tests tagged @visual (one browser)
```

> **Analogy:** a health check-up. You do not run every test on every day. You choose a few for each visit and some only once a year.

In plain English: write down what you check, where and when. Then build the config from the table.

{{exercise:s21-suite-plan-practical-mobile-quick}}

{{check:s21-suite-plan-practical-quiz:q1}}

## Concept 2: tags and projects

A **tag** is a word in a test title that starts with `@`. In Playwright you can set it in the test details:

```js
test('login form shows an error', { tag: '@a11y' }, async ({ page }) => {
  // ...
});
```

A project can use the setting `grep`. It is a pattern. Playwright checks the pattern against the title and the tags. The project keeps only the tests that match.

```js
projects: [
  { name: 'a11y',   use: { ...devices['Desktop Chrome'] }, grep: /@a11y/ },
  { name: 'visual', use: { ...devices['Desktop Chrome'] }, grep: /@visual/ },
],
```

You can also select tests from the command line:
- `npx playwright test --project=a11y` runs one project.
- `npx playwright test --grep @visual` runs the tests with that tag in every project.

A project with a wrong pattern runs **zero tests**. The run is green and proves nothing. Always list the tests of a project once with `npx playwright test --list --project=a11y` and check that the count is not zero.

> **Common mistake:** a tag spelled `@acc` in the config and `@a11y` in the tests. The project selects nothing, and nobody notices.

In plain English: tag the tests, then let a project pick them by tag. Check that it picked something.

{{check:s21-suite-plan-practical-quiz:q2}}

## Debug mission

The `a11y` project exists, the CI is green and takes two seconds. No accessibility test ran. Find out why.

{{exercise:s21-suite-plan-practical-a11y-tag-debug}}

## Concept 3: be honest about what runs where

A plan is only useful if you know what really ran. In this academy:

- The runner only starts **Chromium**. Firefox and WebKit projects are read as config, but they are never started here.
- The tool **axe** (an automatic accessibility checker) is not installed. The `@a11y` tests you write here check names, labels and keyboard use with plain Playwright.
- A visual baseline (the saved picture) cannot stay on disk between academy runs. You practise the config, and you run the real `toHaveScreenshot` flow on your own computer.

On your own computer, with approved tools, the same config runs all browsers. In your report, say which parts ran and which did not.

```diagram
 PLAN (what we want)        RAN (what really ran)
 chromium  firefox  webkit  chromium only
 a11y      visual           a11y (plain checks)   visual: config only
```

> **Common mistake:** saying "tested on three browsers" when the config has three projects but only one ran. A plan is not a result.

In plain English: say what you planned and what you ran. They are not the same.

{{check:s21-suite-plan-practical-quiz:q3}}

## Boss challenge

Finish the suite config. Add the visual project, then list the projects the academy can run.

The academy checks the structure and the facts. It cannot judge if your plan is wise. Ask a teammate to read it too.

{{exercise:s21-suite-plan-practical-visual-boss}}

## Check yourself

{{check:s21-suite-plan-practical-quiz:q4}}

{{check:s21-suite-plan-practical-quiz:q5}}

> **Interview connection:** "How would you set up cross-browser and accessibility testing?" A good answer has five parts. All tests run in one fast browser. The important ones also run in the other engines. There is one phone project. An accessibility tag selects keyboard and label checks. Visual tests run in one browser only. Add that automatic tools find only part of the accessibility problems.

## What you just unlocked

You can turn a coverage question into a plan and a config, and say honestly what ran. This closes Stage 21.
