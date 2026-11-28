---
title: ENOENT, EACCES and npm install errors
tags: error, ENOENT, EACCES, npm, lockfile, files, permissions
---
Purpose: read file, permission and npm errors.

ENOENT. Real message (Node 24):

```text
Error: ENOENT: no such file or directory, open 'C:\project\.runtime\libb\nope.txt'
```
The file or folder does not exist at that path. Relative paths start from the folder where you ran the command, not from the script file. Print `process.cwd()` and check spelling.

EACCES (or EPERM on Windows). The program may not read or write there. The wording can differ slightly between systems. Use a folder you own, such as inside the project. Do not run tools as administrator to get around it.

npm install problems (npm 11 prints `npm error`, older versions print `npm ERR!`):
- Offline or blocked registry. Real example with `npm ci --offline` and nothing in the cache:

```text
npm error code ENOTCACHED
npm error request to https://.../left-pad failed: cache mode is 'only-if-cached' but no cached response is available.
```
- `package.json` and `package-lock.json` disagree. `npm ci` stops and says the files must be in sync. The exact wording can differ between versions. Run `npm install` to update the lock file, then commit both files.
- Never delete the lock file just to make an error go away. It keeps everyone on the same versions.

In plain English: the path is wrong, you may not touch the place, or npm cannot reach or match the packages it needs.

Lessons: s00-paths-cwd, s00-files-permissions-zip, s01-npm-install-safely, s01-npm-versions.
