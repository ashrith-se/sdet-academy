> **Mission:** By the end you can write team rules for a test framework, set up a quality gate, and audit a repository against the rules.

**Time:** about 20 minutes. **Needs:** `s12-framework-standards` and `s13-environments-secrets`.

## Hook

A new tester joins your team. In week one they add `Test1.js`, a typed password and a package with version `latest`. Nobody is angry. Nobody told them the rules, because the rules were never written down. In this lesson you write the rules, and you learn how a team makes sure people follow them.

## Code you will see

| You will see | It means |
|---|---|
| `fileName`, `testName` | values (text) that you change |
| `&&` | AND: every part must be true |
| `\|\|` | OR: one true part is enough |
| `filter(...)` | keep only the items that match a rule |
| `.length` | how many items are in a list |

## Concept 1: governance, naming and code review

**Governance** means the team agrees on rules, writes them down, and checks them. A **standard** is one such rule. Standards save time because nobody argues about the same thing twice.

Start with **naming conventions**. A naming convention is a rule for names.

| Thing | Rule | Example |
|---|---|---|
| Test file | lowercase words with dashes, ends in `.spec.js` | `checkout-pay-card.spec.js` |
| Test name | area, colon, what the user does and sees | `checkout: pays with a valid card and sees the order number` |
| Page object file | the page name and `-page.js` | `checkout-page.js` |

A good name lets you find the right file from a failure message alone.

**Code review** is the second tool. Another person reads each change before it is merged. A reviewer checks the rules, finds mistakes the author cannot see, and learns the change. A review is about the code, not about the person.

> **Analogy:** a library has one way to label books. Anyone can find any book. Without labels, only the librarian can.

In plain English: write the rules once, and let a second person check each change.

{{exercise:s20-standards-governance-naming-quickwin}}

{{check:s20-standards-governance-quiz:q1}}

## Concept 2: reusability, scalability and ownership

**Reusability:** a step that appears in many tests (log in, add to cart) lives in one helper. When it changes, you fix one place. **Maintainability** is how easy the code is to change safely.

**Scalability:** will the framework still work with 10 times more tests and 10 more people? Signs of a framework that scales: tests that do not share data, a clear folder for each area, and a run that can be split over many machines.

**Ownership:** every folder has a named owner. The owner reviews changes, fixes flaky tests and answers questions. In many repositories a file called `CODEOWNERS` lists this. For example:

```diagram
 tests/checkout    ana
 tests/login       bo
 tests/payments    (nobody)   <-- a problem: nobody fixes it
```

**Support** means that the team knows where to ask for help: a chat channel, a name, a reply time. Without ownership and support, a broken test waits for weeks.

> **Common mistake:** a "shared" folder that everyone edits and nobody owns.

In plain English: one helper for repeated steps, and one named owner for every folder.

{{check:s20-standards-governance-quiz:q2}}

## Concept 3: quality gates

A **quality gate** is a check that must pass before code moves forward. The gate is automatic, so it does not depend on someone remembering.

Typical gates for a pull request (a PR is a proposed change):
- all tests passed
- lint is clean (lint is a tool that finds style and safety problems)
- at least one approval from a person who is not the author
- no secret found in the change

All gates must be true together. That is AND, written `&&`. If you join them with OR (`||`), one passing check opens the gate, and the gate protects nothing.

```diagram
 PR --> tests? --> lint? --> reviewer? --> secrets? --> merge
         no         no        no            no
         STOP       STOP      STOP          STOP
```

A gate must also be fair. A gate that fails for flaky reasons teaches people to ignore it.

> **Analogy:** a security gate at an airport. Everyone passes every check, not just one of them.

In plain English: every gate must pass, and the author cannot approve their own change.

{{exercise:s20-standards-governance-gate-debug}}

{{check:s20-standards-governance-quiz:q3}}

## Concept 4: documentation, versions and secrets

**Documentation and onboarding.** A new person should run the first test in 30 minutes. A README with a "How to run" section does this. Measure it: ask the next new person how long it took.

**Version and dependency management.** A dependency is a package your project uses. Rules:
- Save a lockfile (`package-lock.json`) so everyone gets the same versions.
- Do not use `latest` or `*`. They change without a warning.
- A range such as `^9.0.0` is acceptable when the lockfile fixes the exact version.
- Upgrade on purpose, in a small PR, with the tests running.

**Secrets management.** A secret is a password, a token or a key. Never save one in the repository, not even in a file you plan to delete. Git remembers it. Use environment variables locally and the secret store of your CI system. In this academy, use only fake values.

> **Common mistake:** committing a `.env` file "just once". The history keeps it.

In plain English: document how to start, pin the versions, and keep secrets out of git.

{{check:s20-standards-governance-quiz:q4}}

## Boss challenge

Audit a small test repository. Find the real problems, point to proof in the data, and say how you will measure each fix. One item on the menu is not a problem, so check each one before you report it.

The academy checks the structure and the facts. It cannot judge how well you write. Ask a teammate to read it too.

{{exercise:s20-standards-governance-audit-boss}}

## Check yourself

{{check:s20-standards-governance-quiz:q5}}

Finish the quiz at the end of the page.

> **Interview connection:** "What standards would you set for a new automation framework?" A good answer lists naming rules, a review rule and quality gates. It adds folder owners, pinned versions with a lockfile and secrets in a store. It ends with a README that gets a new person running quickly.

> **Interview connection:** "A test has no owner and fails weekly. What do you do?" A good answer: find the owner from the history, add it to the owners file, make a ticket, and set a date to fix or delete the test.

## What you just unlocked / next

You can write and check team standards. Next: review a whole framework with measured improvements, including flaky tests, speed and metrics.
