// playwright.config.js
// A real config is wrapped in defineConfig(...). Here it is a plain object so the academy can read it.
// The folder with your test files is called "tests".
export default {
  // 👉 YOUR TURN: this folder name is wrong
  testDir: './test',
  use: {
    baseURL: 'http://127.0.0.1:4320',
  },
};
