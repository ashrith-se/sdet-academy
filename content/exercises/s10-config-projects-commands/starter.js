// Each command is a list of words. The academy only reads your list. It does not run it.
export const runOneFile = ['npx', 'playwright', 'test', 'tests/login.spec.js'];
export const runOneTest = ['npx', 'playwright', 'test', 'tests/login.spec.js:12'];
export const runOneProject = ['npx', 'playwright', 'test', '--project=chromium'];

// 👉 YOUR TURN: run the folder tests/shop, only in the project chromium, with the browser window visible.
export const runFolderVisible = ['npx', 'playwright', 'test'];
