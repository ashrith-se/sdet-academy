// Project 9, part 1, final task. File: config/config.ts in a real project.
// loadConfig reads settings from an env object. In a real run this is process.env.
// The password is a secret: it comes only from the environment, never from a file.

export type Config = { envName: string; baseUrl: string; user: string; password: string; ci: boolean; workers: number };

const BASE_URLS: Record<string, string> = {
  local: 'http://127.0.0.1:4320',
  staging: 'https://staging.shop.example.test',
  production: 'https://shop.example.test',
};

export function loadConfig(env: Record<string, string | undefined>): Config {
  const envName = env.TEST_ENV || 'local';
  if (!Object.hasOwn(BASE_URLS, envName)) {
    throw new Error(`Unknown TEST_ENV "${envName}". Choose one of: ${Object.keys(BASE_URLS).join(', ')}.`);
  }
  // BASE_URL, when it is set and not empty, replaces the address from the table.
  const baseUrl = env.BASE_URL || BASE_URLS[envName]!;
  const ci = env.CI === 'true';

  // 👉 YOUR TURN (1): workers. Read env.WORKERS. If it is not set, use 2 when ci is true, else 1.
  // If it is set, it must be a whole number from 1 to 16. Otherwise throw: WORKERS must be a whole number from 1 to 16.
  const workers = 1;

  // 👉 YOUR TURN (2): password. For the local environment the default is 'Password123!'.
  // For any other environment TEST_PASSWORD must be set. If it is missing, throw: Missing secret TEST_PASSWORD for staging.
  // (Use the real environment name in the message.)
  const password = env.TEST_PASSWORD || 'Password123!';

  return { envName, baseUrl, user: env.TEST_USER || 'user@example.test', password, ci, workers };
}

// 👉 YOUR TURN (3): return one line of text for the logs, such as:
// staging https://staging.shop.example.test as user@example.test password ******** workers 2
// The real password must never appear in this text.
export function describeConfig(config: Config): string {
  return '';
}
