// config.js - the "projects" part of a Playwright config, as a plain object.
//
// One project signs in once and saves one file for each role (the "setup" project).
// Then one project per role runs its tests with its own file.
// The shared playwright.config.ts of a real project has the same shape.
export const config = {
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.js/ },
    {
      name: 'as-user',
      use: { storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
    {
      name: 'as-admin',
      use: { storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
    },
  ],
};
