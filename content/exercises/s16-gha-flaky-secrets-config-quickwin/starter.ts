// The retry settings of a playwright.config file, written as a small function.
// In the real file you would call it like this: makeConfig(process.env)
type Env = Record<string, string | undefined>;
type Config = { retries: number; forbidOnly: boolean; workers: number | undefined };

export function makeConfig(env: Env): Config {
  // 👉 YOUR TURN: retry 2 times on CI, and never on your own computer.
  const retries = 2;
  const onCI = Boolean(env.CI);
  return {
    retries,
    forbidOnly: onCI,
    workers: onCI ? 1 : undefined,
  };
}
