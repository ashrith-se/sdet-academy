const isCI = Boolean(process.env.CI);

export default {
  testDir: './tests',
  fullyParallel: true,
  timeout: 30000,
  // 👉 YOUR TURN: choose these three values with  isCI ? onCI : onYourComputer
  retries: 0,
  workers: undefined,
  forbidOnly: false,
};
