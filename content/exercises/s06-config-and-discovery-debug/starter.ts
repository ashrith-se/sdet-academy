// playwright.config.ts
export default {
  testDir: './tests',
  // 👉 YOUR TURN: this pattern does not match the file names. Fix it or remove it.
  testMatch: '**/*.tests.js',
  use: {
    baseURL: 'http://127.0.0.1:4320',
  },
};
