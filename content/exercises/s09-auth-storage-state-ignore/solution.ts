// gitignore.ts - the text of a `.gitignore` file, kept in a string so the academy can check it.
//
// Git skips every file that matches a line of this text. A line can be:
//   a folder, written with a slash at the end:  node_modules/
//   one file:                                     notes.txt
//   all files with an ending:                     *.log
//
// Why it matters: a storage-state file holds a real session cookie.
// Anyone who finds it in the repository can sign in as that user.
// The tests save their state in the folder  auth/  (for example auth/user.json).

export const gitignore: string = `
# dependencies and test output
node_modules/
test-results/

# 👉 YOUR TURN: add ONE line here so that everything inside the auth/ folder is ignored.
auth/

`;
