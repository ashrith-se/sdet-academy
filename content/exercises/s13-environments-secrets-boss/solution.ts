// Mini boss: load a safe config from environment variables.
export type EnvName = 'dev' | 'test' | 'staging' | 'production';

export interface Config {
  envName: EnvName;
  baseUrl: string;
  user: string;
  password: string;
}

const BASE_URLS: Record<EnvName, string> = {
  dev: 'http://127.0.0.1:4320',
  test: 'http://127.0.0.1:4320',
  staging: 'https://staging.example.test',
  production: 'https://www.example.test',
};

function isEnvName(value: string): value is EnvName {
  return value === 'dev' || value === 'test' || value === 'staging' || value === 'production';
}

export function loadConfig(env: Record<string, string | undefined>): Config {
  const name = env.TEST_ENV || 'test';
  if (!isEnvName(name)) {
    throw new Error(`Unknown TEST_ENV "${name}". Use dev, test, staging or production.`);
  }
  const baseUrl = env.BASE_URL || BASE_URLS[name];
  const password = env.USER_PASSWORD;
  if (!password) {
    throw new Error('USER_PASSWORD is not set. Put it in your .env file or the secret store of the build server.');
  }
  if (name === 'production') {
    throw new Error('Refusing to run tests against production.');
  }
  return { envName: name, baseUrl, user: env.USER_EMAIL || 'user@example.test', password };
}
