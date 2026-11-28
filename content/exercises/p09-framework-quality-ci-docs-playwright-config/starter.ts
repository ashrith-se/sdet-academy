// Project 9, part 3: the Playwright configuration of the framework. File: playwright.config.ts in a real project.
// The real file calls defineConfig({ ... }). Here a function returns the same plain object, so the academy can check each value.
// isCi is true on a build server and false on your own computer.

export type FrameworkConfig = {
  testDir: string;
  fullyParallel: boolean;
  forbidOnly: boolean;
  retries: number;
  workers: number | undefined;
  reporter: Array<[string] | [string, Record<string, string>]>;
  use: { baseURL: string; trace: 'off' | 'on' | 'on-first-retry' | 'retain-on-failure'; screenshot: 'off' | 'only-on-failure'; video: 'off' | 'retain-on-failure' };
};

export function buildConfig(isCi: boolean, baseURL: string): FrameworkConfig {
  return {
    testDir: './tests',
    // Tests inside one file may run at the same time. This needs tests that do not share state.
    fullyParallel: true,
    // On the build server, a test.only left in the code must fail the run.
    forbidOnly: isCi,
    // 👉 YOUR TURN: retry a failed test 2 times on the build server. Do not retry on your own computer.
    retries: 0,
    // On the build server use 2 workers. On your computer let Playwright choose (undefined).
    workers: isCi ? 2 : undefined,
    // The list reporter prints to the terminal. The html reporter saves a report folder. It must not open a browser on the build server.
    reporter: isCi ? [['list'], ['html', { open: 'never' }]] : [['list']],
    use: {
      baseURL,
      // A trace is a recording of a test that you can replay. Keep it only when a retry happens.
      trace: 'on-first-retry',
      screenshot: 'only-on-failure',
      video: 'off',
    },
  };
}
