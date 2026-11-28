---
title: Cannot find module / ERR_MODULE_NOT_FOUND
tags: error, node, npm, import, require, modules
---
Purpose: fix a missing package or a wrong file path when Node starts.

Real messages (Node 24):

```text
Error: Cannot find module 'nopkg'
Require stack:
```
This one comes from `require('nopkg')` (CommonJS).

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'C:\project\.runtime\libb\nofile.js' imported from C:\project\.runtime\libb\a.mjs
```
This one comes from `import ... from './nofile.js'` (ES modules).

Causes and fixes:
- A package is not installed. Run `npm install` in the project folder, or add the package you need.
- You are in the wrong folder. Check with `pwd`.
- A relative path is wrong. Check spelling and capitals.
- In ES modules, a relative import needs the file extension. Write `./util.js`. In a TypeScript project that uses `.ts` files, check what the project's own imports do and follow it.
- The package name is misspelled.

In plain English: Node looked for a file or package and it was not there. Check the name, the folder, and whether you ran `npm install`.

Lessons: s01-node-modules-async, s01-npm-concepts, s02-modules-json, s00-paths-cwd.
