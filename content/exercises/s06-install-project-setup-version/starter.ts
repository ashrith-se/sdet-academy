// setup-notes.ts
// This is a tiny copy of the package.json of a test project.
const packageJson = {
  name: 'shop-tests',
  scripts: { test: 'playwright test' },
  devDependencies: { '@playwright/test': '1.63.0' },
};

// 👉 YOUR TURN: write the Playwright version from packageJson above, as text.
export const playwrightVersion = 'TODO';

// This is the command that prints the installed version. It is already done for you.
export const checkCommand = 'npx playwright --version';
