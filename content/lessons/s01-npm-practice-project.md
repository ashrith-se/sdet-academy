> **Mission:** By the end you can describe how to create a small npm project, add a script, and run it. The academy cannot run npm or install packages for you, so this lesson uses reading and writing puzzles.

## Hook: your first real project

Until now you read other people's packages and files. Today you meet a whole small project from start to finish: the **Tiny Greeter**. It prints a greeting. It needs no extra packages, and so nothing here needs approval to install. It is the best way to see how all the pieces from this stage fit together.

**How this lesson is practised:** the academy does not run npm for you. You complete the project's files as small puzzles. Then, in "Try it on your computer" boxes, you can build the same project in a scratch folder, if you like.

## Code you will see

| What it looks like | What it means |
|---|---|
| `{ greet: 'node greet.js' }` | A script name and its command |
| `'module'` (quotes) | Text |
| `pkg.scripts.start` | From `pkg`, take `scripts`, then take `start` |
| `// note` | A note for humans |

## Concept 1: the project folder

A project is one folder that holds everything. Ours will look like this:

```
tiny-greeter/
|-- package.json     the description and the scripts
`-- greet.js         the program: prints a greeting
```

Create the folder, go into it, and ask npm for a package.json:

```
mkdir tiny-greeter
cd tiny-greeter
npm init -y
```

npm answers with the file's content and writes `package.json` (we showed this output earlier in the stage). The name `tiny-greeter` comes from the folder.

> **Try it on your computer (optional):** make a scratch folder somewhere safe, such as inside your Documents, and run those three commands. You will see a new `package.json` appear. You installed nothing.

{{exercise:s01-npm-practice-project-init}}

**In plain English:** a project is a folder with a package.json at its centre.

{{check:s01-npm-practice-project-quiz:q1}}

## Concept 2: add a script and run it

Create `greet.js` next to package.json with one line:

```js
console.log('Hello, Sam!');
```

Now add a script so you do not have to remember the command. Inside package.json, in `scripts`:

```json
"scripts": {
  "greet": "node greet.js"
}
```

Run it:

```
npm run greet
```

Expected output:

```
> tiny-greeter@1.0.0 greet
> node greet.js

Hello, Sam!
```

The first two lines are npm telling you what it runs. The last line is your program.

{{exercise:s01-npm-practice-project-script}}

{{check:s01-npm-practice-project-quiz:q2}}

## Concept 3: when `import` fails

Many examples start with `import path from 'node:path';`. If you run such a file in a project made by `npm init -y`, you may see:

```
SyntaxError: Cannot use import statement outside a module
```

Why? `npm init -y` writes `"type": "commonjs"` (checked on npm 11 here), the old module style. The fix is a one-word change in package.json: `"type": "module"`.

Here is the mystery for you.

{{exercise:s01-npm-practice-project-type-debug}}

> **Common mistake:** changing the code instead of the setting. The code was fine. The project setting told Node to expect the old style.

{{check:s01-npm-practice-project-quiz:q3}}

**In plain English:** the `type` field tells Node whether `.js` files use `import` or `require`.

## Boss challenge

Complete the whole package description of the Tiny Greeter: name, version, type and a start script.

{{exercise:s01-npm-practice-project-boss}}

## Check yourself

The quiz asks how this project stays free of installs, and where your files should live.

> **Interview connection:** "Walk me through setting up a new Node project." A good answer: make a folder. Run `npm init`. Set the module type. Add scripts. Add dependencies only when needed (dev ones with `--save-dev`). Commit package.json and the lock file. Keep node_modules out of Git.

## What you just unlocked

You built a whole Node project in your head: folder, package.json, script, module type. Next: **debugging**. What do you do when something does not work?
