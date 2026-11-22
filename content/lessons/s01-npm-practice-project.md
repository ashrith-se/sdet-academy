> **Mission:** Build a tiny package called **tiny-greeter** on paper and in code: author its `package.json`, add a script safely, predict what `npm run` prints, handle a blocked install honestly, and generate a whole manifest from a plan.

## Hook: the tiny package that must work anywhere

Your team wants a one-line command, `npm run greet`, that prints a greeting. Easy, except the project must work on a managed computer where installing extra packages might not be allowed. So you will build it with **zero dependencies**, and prove you understand every part. This is the same skill you will use at the start of every real test project: a folder, a `package.json`, a script, and a run.

**How this is practised:** in this mission the "project" is a text you author and check in code, because the academy never lets a web page run `npm` for you. Each chapter is validated by hidden checks that parse **your** JSON. When you work on your own machine you can repeat the same steps for real; the commands are listed below (read them first, they only touch the new folder).

## The map of the project

```diagram
 tiny-greeter/              <- the project folder (your working directory)
 |-- package.json           <- identity + scripts (Chapter 1 and 2)
 `-- greet.js               <- the code that npm run greet executes
```

`greet.js` is two lines of JavaScript you already understand:

```js
// greet.js
console.log('Hello, ' + (process.argv[2] ?? 'world') + '!');
```

`node greet.js` prints `Hello, world!` and `node greet.js Sam` prints `Hello, Sam!` (`process.argv[2]` is the first argument after the script name, and `??` supplies the default).

**On your own machine, the real-life version** (creates only a new folder; nothing is downloaded):

| Step | bash / zsh | PowerShell |
|---|---|---|
| make and enter the folder | `mkdir tiny-greeter && cd tiny-greeter` | `mkdir tiny-greeter; cd tiny-greeter` |
| generate package.json | `npm init -y` | `npm init -y` |
| create greet.js | open it in VS Code and type the two lines | same |
| run it | `npm run greet` | `npm run greet` |

`npm init -y` writes defaults (name from the folder, version `1.0.0`, a placeholder `test` script, `"type": "commonjs"`). You then edit the file to match what you want, which is exactly Chapter 1.

## Chapter 1: author the package.json

You know the fields: identity (`name`, `version`, `description`), safety (`private`), module system (`type`) and `scripts`. The rule for this package: **no dependencies**, because it needs nothing but Node.

{{exercise:s01-npm-practice-project-manifest}}

> **Common mistake:** `"private": "true"` (a string) instead of `true`. JSON booleans have no quotes. Likewise a trailing comma after the last property makes the whole file unreadable.

{{check:s01-npm-practice-project-quiz:q1}}

## Chapter 2: add a script without breaking the file

You want a second script later. Hand-editing risks a missing comma, so tools edit JSON by **parsing** it, changing the object and writing it back. npm itself does this (`npm pkg set scripts.hello="node hello.js"` is a real command that edits for you).

{{exercise:s01-npm-practice-project-script}}

## Chapter 3: predict before you run

Predicting is a professional habit: say what you expect, then run, then compare. For `npm run greet` you should expect npm's two header lines and then your program's own output:

```
> tiny-greeter@0.1.0 greet
> node greet.js

Hello, world!
```

And for a script that does not exist:

```
npm error Missing script: "nope"
npm error
npm error To see a list of scripts, run:
npm error   npm run
```

(Both are real npm 11 output formats, from the earlier lesson.) Passing a name: `npm run greet -- Sam` prints `Hello, Sam!`, because everything after `--` goes to your command.

{{exercise:s01-npm-practice-project-predict}}

{{check:s01-npm-practice-project-quiz:q3}}

## Chapter 4: "I cannot install it" (the honest chapter)

Later, someone asks you to add a fancy greeting library. `npm install fancy-greeter` fails. What now? The tempting wrong answers are "turn off the certificate check", "run as administrator" or "copy it from a website". All of these bypass security controls, and none are acceptable on a managed device.

The professional answers, in order:

1. **Read the exact error code** (`E404`, `ETIMEDOUT`, `E403`, `SELF_SIGNED_CERT_IN_CHAIN`, `EACCES`).
2. **Check the basics:** spelling, folder, network, the approved registry settings.
3. **Do you need it at all?** Node has built-ins (`node:test`, `node:assert`, `fetch`, `node:path`). Our greeter needs none.
4. **Ask** for approval or access, and **document** what is blocked and why.

A helper that gives advice must never give bad advice. This one does. Fix it:

{{exercise:s01-npm-practice-project-policy-debug}}

{{check:s01-npm-practice-project-quiz:q4}}

## Chapter 5 (boss): the project generator

Final test. You now generate whole manifests from a plan, with sorted dependencies, versions from the approved mirror, a fixed key order, and an honest list of anything that could not be installed. No step-by-step help: the rules are in the instructions, the edge cases in the hidden checks.

{{exercise:s01-npm-practice-project-boss}}

## Check yourself

Five questions: folders, arguments, `--`, and the "cannot install" decision.

## Interview connection

> **Interview connection:** "You join a project and `npm install` fails behind the organization proxy. Walk me through it." A good answer: read the error code, confirm Node/npm versions and the working directory, check the configured registry and proxy against the approved ones, never disable TLS verification or use admin rights, ask the team or IT for the supported configuration, and meanwhile use built-ins or an already-approved mirror. Mention documenting the blocker.

## What you just unlocked

You can create and read a package, edit its scripts safely, predict `npm run`, and respond to a blocked install without bypassing a control. That closes the npm block. Last stop in the Getting Started section: reading errors and stack traces.
