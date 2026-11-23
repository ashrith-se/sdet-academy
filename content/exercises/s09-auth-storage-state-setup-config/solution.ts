// config.ts - the "projects" part of a Playwright config, as a plain object.
//
// Idea: a project called "setup" logs in once and saves the state file.
// The project called "chromium" runs the real tests with that file.
// "dependencies" tells Playwright: run the setup project FIRST.
//
// Playwright stops with this error:
//   Project 'chromium' depends on unknown project 'setup'

type Project = {
  name: string;
  testMatch?: RegExp;
  use?: { storageState?: string };
  dependencies?: string[];
};

export const config: { projects: Project[] } = {
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'chromium',
      use: { storageState: 'playwright/.auth/user.json' },
      // 👉 YOUR TURN: one name in this list has a typo. Fix it.
      dependencies: ['setup'],
    },
  ],
};
