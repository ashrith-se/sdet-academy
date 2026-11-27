// The retry settings of a playwright.config file, written as a small function.
// In the real file you would call it like this: makeConfig(process.env)
export function makeConfig(env) {
  const retries = env.CI ? 2 : 0;
  const onCI = Boolean(env.CI);
  return {
    retries,
    forbidOnly: onCI,
    workers: onCI ? 1 : undefined,
  };
}
