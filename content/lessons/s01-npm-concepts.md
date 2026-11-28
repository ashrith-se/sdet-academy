> **Mission:** By the end you can explain what npm does, read a `package.json`, and say where a dependency belongs. The academy cannot run npm or install packages for you, so this lesson uses reading and writing puzzles.

## Hook: the shopping list for a project

Mina joins a new team and gets one small file called `package.json`. With that one file, her computer can fetch twenty tools and set up the whole project. How? The file is a **shopping list**, and npm is the shopper. This lesson shows you how to read the list.

**How this lesson is practised:** you read and fix package.json data in small puzzles. You do not install anything here. Real installing comes later, and only in ways that are allowed on your computer.

## Code you will see

| What it looks like | What it means |
|---|---|
| `{ name: 'x' }` | Labelled facts inside curly braces |
| `pkg.scripts.test` | From `pkg`, take `scripts`, then take `test` |
| `'tiny-greeter'` (quotes) | Text |
| `// note` | A note for humans |

## Concept 1: npm is not Node

**Node** runs JavaScript. **npm** (Node Package Manager) fetches and organises **packages**. A package is a bundle of code written by someone else. You use it instead of writing everything yourself.

> **Analogy:** Node is the kitchen. npm is the grocery delivery. The delivery does not cook, and the kitchen does not shop.

npm comes with Node.

> **Try it on your computer:** type `npm --version`. You should see a version number such as `11.19.1`. Yours may differ.

{{exercise:s01-npm-concepts-node-or-npm}}

**In plain English:** Node runs code. npm fetches packages.

{{check:s01-npm-concepts-quiz:q1}}

## Concept 2: package.json, the shopping list

Every npm project has a file called **package.json**. It is JSON (you just learned that). Here is a small one:

```json
{
  "name": "tiny-greeter",
  "version": "1.0.0",
  "scripts": {
    "test": "node --test"
  },
  "dependencies": {},
  "devDependencies": {
    "@playwright/test": "^1.63.0"
  }
}
```

| Field | What it holds |
|---|---|
| `name` | The name of the package |
| `version` | Its version number |
| `scripts` | Shortcuts for commands, run with `npm run` |
| `dependencies` | Packages needed when the app runs |
| `devDependencies` | Tools needed only while developing and testing |

> **Analogy:** `dependencies` are the ingredients in the meal. `devDependencies` are the kitchen tools, like the whisk. Guests eat the meal and never see the whisk.

You create one with `npm init -y`. The `-y` flag means "yes to every question". npm 11 writes something like this (checked on this machine):

```json
{
  "name": "tiny-greeter",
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

The name comes from the folder name.

{{exercise:s01-npm-concepts-repair-debug}}

**In plain English:** package.json lists the name, the commands and the packages a project needs.

{{check:s01-npm-concepts-quiz:q5}}

## Concept 3: runtime versus dev dependencies

A project often needs two kinds of packages.

- **Runtime** (`dependencies`): needed when the program does its real job. A web server library is one.
- **Dev** (`devDependencies`): needed only while building or testing. A test tool such as Playwright is one.

Why separate them? The real product stays smaller and safer. Only what is needed gets shipped.

```diagram
  package.json
     |-- dependencies      -> needed by users
     `-- devDependencies   -> needed by us (tests, tools)
```

{{exercise:s01-npm-concepts-dev-or-runtime}}

{{check:s01-npm-concepts-quiz:q3}}

> **Common mistake:** putting everything in `dependencies`. It still works, but the product carries tools nobody needs.

## Boss challenge

Finish a package.json: name it and move the test tool to the right section.

{{exercise:s01-npm-concepts-boss}}

## Check yourself

The quiz asks what a dependency is, and which command creates a package.json.

> **Interview connection:** "What is the difference between dependencies and devDependencies?" A good answer: dependencies are needed at runtime. devDependencies are only for development and testing, such as test frameworks.

## What you just unlocked

You can read a package.json and sort dependencies. Next: **npm commands**. How do you install a package, and how do you run a script?
