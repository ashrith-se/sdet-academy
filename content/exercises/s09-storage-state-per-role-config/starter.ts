// config.ts - the "projects" part of a Playwright config, as a plain object.
//
// One project signs in once and saves one file for each role (the "setup" project).
// Then one project per role runs its tests with its own file.
// The shared playwright.config.ts of a real project has the same shape.
export const config: { projects: Array<{ name: string; testMatch?: RegExp; use?: { storageState: string }; dependencies?: string[] }> } = {
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'as-user',
      use: { storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
    {
      name: 'as-admin',
      // 👉 YOUR TURN: this project must use the file of the ADMIN, not the file of the user.
      use: { storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
};
