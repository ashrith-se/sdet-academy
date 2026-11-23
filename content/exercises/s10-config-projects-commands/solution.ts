// Each command is a list of words. The academy only reads your list. It does not run it.
export const runOneFile = ['npx', 'playwright', 'test', 'tests/login.spec.js'];
export const runOneTest = ['npx', 'playwright', 'test', 'tests/login.spec.js:12'];
export const runOneProject = ['npx', 'playwright', 'test', '--project=chromium'];

export const runFolderVisible = ['npx', 'playwright', 'test', 'tests/shop', '--project=chromium', '--headed'];
