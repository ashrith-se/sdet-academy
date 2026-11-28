---
title: Node and npm basics
tags: node, npm, npm ci, npm install, npm run, npx, package.json, package-lock.json
---
Purpose: the Node and npm lines used in this course.

| Command | What it does |
|---|---|
| `node --version` | Show the Node version. |
| `node file.js` | Run a JavaScript file. |
| `npm install` | Install what `package.json` lists. It may update `package-lock.json`. |
| `npm install <name>` | Add a package to `dependencies`. |
| `npm install -D <name>` | Add a package to `devDependencies` (tools for development). |
| `npm ci` | Install exactly what `package-lock.json` says. It deletes `node_modules` first. It fails if `package.json` needs something that the lock file does not list, or lists at a different version. |
| `npm run <script>` | Run a script from the `scripts` part of `package.json`. |
| `npm test` | Short for `npm run test`. |
| `npx <tool>` | Run a tool from `node_modules` (or fetch it), such as `npx playwright test`. |
| `npm ls <name>` | Show which version is installed. |

`npm ci` or `npm install`?
- Use `npm ci` in CI and on a fresh clone. You get the same versions every time.
- Use `npm install` when you add or change a package.

Typical set of scripts:

```json
{ "scripts": { "test": "playwright test", "test:headed": "playwright test --headed" } }
```
Then: `npm run test:headed`. Add flags after `--`: `npm run test -- --grep @smoke`.

In plain English: `package.json` is the shopping list. `package-lock.json` is the exact receipt.

Common mistake: deleting `package-lock.json` to "fix" an error. Versions then change without warning.

See lesson s01-npm-commands, lesson s01-npm-concepts and lesson s01-npm-install-safely.
