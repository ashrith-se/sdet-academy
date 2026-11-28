> **Mission:** By the end you can choose the right npm command to add, remove and run things, and explain what `npx` does. The academy cannot run npm or install packages for you, so this lesson uses reading and writing puzzles.

## Hook: ten commands for one job

Sam has to add a test tool, run the tests, start the app and remove an old package. Four jobs, four commands. They look alike, so they get mixed up all the time. This lesson gives each command a clear picture.

**How this lesson is practised:** the academy does not run npm for you, and it never installs anything. You write the commands as text and the check reads them. If you want to try real installs, do it only where it is allowed. Section "Installing safely" comes later in this stage.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'npm install vitest'` (quotes) | Text. Here, a command written as text |
| `{ start: 'node server.js' }` | Labelled facts: a script name and its command |
| `// note` | A note for humans |

## Concept 1: install and uninstall

| Job | Command |
|---|---|
| Install everything listed in package.json | `npm install` |
| Add a package people need at runtime | `npm install express` |
| Add a tool only for development | `npm install --save-dev vitest` (short: `-D`) |
| Remove a package | `npm uninstall left-pad` |

The command downloads the package, puts it into the `node_modules` folder, and writes it into package.json.

> **Analogy:** `install` is "add to my shopping list and put it in the cupboard". `uninstall` is "take it off the list and out of the cupboard".

{{exercise:s01-npm-commands-save-dev}}

> **Common mistake:** forgetting the flag, so a tool for testing ends up in `dependencies`.

**In plain English:** install adds, `--save-dev` adds a developer tool, uninstall removes.

{{check:s01-npm-commands-quiz:q1}}

## Concept 2: npm run and scripts

The `scripts` section of package.json holds shortcuts:

```json
"scripts": {
  "test":  "node --test",
  "hello": "node hello.js",
  "start": "node server.js"
}
```

Run one with `npm run hello`. npm finds `hello` and starts the command behind it. Two names are special: `npm test` and `npm start` do not need the word `run`.

```
$ npm run hello

> tiny-greeter@1.0.0 hello
> node hello.js

Hello
```

(This output was produced on this machine. npm prints the package name and the command, then the program's own output.)

> **Analogy:** Scripts are speed-dial buttons. The button has a short name, and behind it is a long number.

{{exercise:s01-npm-commands-which-script}}

Now a mystery. `npm start` finds nothing.

{{exercise:s01-npm-commands-start-debug}}

{{check:s01-npm-commands-quiz:q3}}

**In plain English:** a script is a named shortcut, and `npm run name` presses the button.

## Concept 3: npx

`npx` runs a command from a package. If the package is not there yet, it can fetch it first.

- `npm` manages packages: install, remove, list.
- `npx` runs a package's tool: `npx playwright test`.

> **Analogy:** npm stocks the shelf. npx takes one thing off the shelf and uses it right now.

> **Try it on your computer:** type `npx --version`. You should see a version number (on this machine it is `11.19.1`, the same as npm).

On a managed computer, `npx` may download code. Only run `npx` commands from sources you trust.

{{check:s01-npm-commands-quiz:q5}}

## Boss challenge

Four jobs with four commands. Two of the commands are wrong. Fix them.

{{exercise:s01-npm-commands-boss}}

## Check yourself

The quiz asks about `npm install` without a name, and about the shortcuts that need no `run`.

> **Interview connection:** "What is the difference between `npm install` and `npm ci`?" A good start: `npm install` can update the lock file, and `npm ci` installs exactly what the lock file says, which is better for pipelines. You will see the lock file in the next lesson.

## What you just unlocked

You can choose install, uninstall, run and npx for each job. Next: **versions**. What do `^1.2.3` and the lock file mean?
