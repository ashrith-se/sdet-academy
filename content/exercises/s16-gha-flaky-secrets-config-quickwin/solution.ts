// The retry settings of a playwright.config file, written as a small function.
// In the real file you would call it like this: makeConfig(process.env)
type Env = Record<string, string | undefined>;
type Config = { retries: number; forbidOnly: boolean; workers: number | undefined };

export function makeConfig(env: Env): Config {
  const retries = env.CI ? 2 : 0;
  const onCI = Boolean(env.CI);
  return {
    retries,
    forbidOnly: onCI,
    workers: onCI ? 1 : undefined,
  };
}
