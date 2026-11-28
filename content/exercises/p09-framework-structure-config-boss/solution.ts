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

  let workers = ci ? 2 : 1;
  if (env.WORKERS !== undefined && env.WORKERS !== '') {
    const n = Number(env.WORKERS);
    if (!/^\d+$/.test(env.WORKERS) || n < 1 || n > 16) throw new Error('WORKERS must be a whole number from 1 to 16');
    workers = n;
  }

  let password = env.TEST_PASSWORD;
  if (!password) {
    if (envName !== 'local') throw new Error(`Missing secret TEST_PASSWORD for ${envName}`);
    password = 'Password123!';
  }

  return { envName, baseUrl, user: env.TEST_USER || 'user@example.test', password, ci, workers };
}

export function describeConfig(config: Config): string {
  return `${config.envName} ${config.baseUrl} as ${config.user} password ******** workers ${config.workers}`;
}
