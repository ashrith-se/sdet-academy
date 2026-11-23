const isCI = Boolean(process.env.CI);

export default {
  testDir: './tests',
  fullyParallel: true,
  timeout: 30000,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  forbidOnly: isCI,
};
