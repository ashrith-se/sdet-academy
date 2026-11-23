// setup-notes.ts
const packageJson = {
  name: 'shop-tests',
  scripts: { test: 'playwright test' },
  devDependencies: { '@playwright/test': '1.63.0' },
};

export const playwrightVersion = packageJson.devDependencies['@playwright/test'];

export const checkCommand = 'npx playwright --version';
