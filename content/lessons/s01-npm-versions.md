> **Mission:** By the end you can read a version number and a range like `^1.2.3`, and explain what `package-lock.json` and `node_modules` are for. The academy cannot run npm or install packages for you, so this lesson uses reading and writing puzzles.

## Hook: "it worked yesterday"

Lee runs the tests on Monday and they pass. On Tuesday a teammate runs the same project and 12 tests fail. Nobody changed the code. What changed? One package had published a new version overnight, and the project picked it up. This lesson shows how versions work, and how a lock file stops surprises.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'~1.4.0'` (quotes) | Text. Here, a version rule |
| `['a', 'b']` | A list of items |
| `true` / `false` | A yes or no answer |
| `// note` | A note for humans |

## Concept 1: version numbers (semantic versioning)

Packages use three-part versions called **semantic versioning**: `major.minor.patch`.

```
   2 . 4 . 1
   | | | | |
 major  | patch   fixes a bug
        minor     adds a feature
```

- **Patch** (`2.4.1` to `2.4.2`): a bug fix. Safe.
- **Minor** (`2.4.1` to `2.5.0`): a new feature. Should be safe.
- **Major** (`2.4.1` to `3.0.0`): something may break.

> **Analogy:** Think of a phone app. A patch is "bug fixes". A minor is "new emoji". A major is "we redesigned everything".

{{exercise:s01-npm-versions-minor}}

**In plain English:** major.minor.patch, and a bigger first number means a bigger change.

{{check:s01-npm-versions-quiz:q1}}

## Concept 2: version ranges

In package.json you can say which updates are welcome.

| You write | It allows | Example for the starting version `1.4.0` |
|---|---|---|
| `1.4.0` | Exactly this version | only 1.4.0 |
| `~1.4.0` | Patch updates | 1.4.1, 1.4.9 (not 1.5.0) |
| `^1.4.0` | Minor and patch updates | 1.4.1, 1.9.0 (not 2.0.0) |

The `^` (caret) is the default when you run `npm install`. It protects you from a new major number but welcomes the rest.

> **Common mistake:** assuming the caret allows everything. It never crosses to a new major version.

{{exercise:s01-npm-versions-caret}}

{{check:s01-npm-versions-quiz:q2}}

**In plain English:** `~` allows fixes, `^` allows fixes and features, no symbol allows nothing new.

## Concept 3: the lock file and node_modules

A range allows several versions. So which one did you get? The answer is recorded in **package-lock.json**. It lists the exact version of every package, and of every package that package needs.

The **node_modules** folder is where the downloaded code lives. npm builds it from package.json and the lock file. It is big and can be rebuilt at any time, so it never goes into Git.

```diagram
  package.json         ->  "which versions are allowed"     (share it)
  package-lock.json    ->  "which versions we really got"   (share it)
  node_modules/        ->  the downloaded code              (do NOT share, rebuild)
```

> **Analogy:** The shopping list says "any brand of pasta". The receipt says "brand X, 500 grams". The receipt makes sure the next person buys exactly the same thing. The cupboard (node_modules) can always be restocked.

**Local and global.** A **local** install goes into this project's node_modules. A **global** install goes into one place shared by the whole computer. Prefer local installs: each project keeps its own versions, and global installs can need extra rights, which you may not have on a managed computer.

Here is Lee's mystery.

{{exercise:s01-npm-versions-lock-debug}}

{{check:s01-npm-versions-quiz:q3}}

## Boss challenge

Two rules are described in words. Write the version text for each.

{{exercise:s01-npm-versions-boss}}

## Check yourself

The quiz asks what is inside `node_modules` and the difference between local and global installs.

> **Interview connection:** "Why do we commit package-lock.json?" A good answer: it records exact versions, so every developer and every pipeline gets the same code, and builds are repeatable.

## What you just unlocked

You can read versions and ranges, and you know which files to share. Next: **installing safely**, and what to do when an install fails.
