// Mini boss: load a safe config from environment variables.
const BASE_URLS = {
  dev: 'http://127.0.0.1:4320',
  test: 'http://127.0.0.1:4320',
  staging: 'https://staging.example.test',
  production: 'https://www.example.test',
};
function isEnvName(value) {
  return value === 'dev' || value === 'test' || value === 'staging' || value === 'production';
}
export function loadConfig(env) {
  const name = env.TEST_ENV || 'test';
  if (!isEnvName(name)) {
    throw new Error(`Unknown TEST_ENV "${name}". Use dev, test, staging or production.`);
  }
  // 👉 YOUR TURN: fix the three places below.
  // 1. use BASE_URL when it is set, otherwise the table
  const baseUrl = BASE_URLS[name];
  // 2. a missing USER_PASSWORD must throw an error that names USER_PASSWORD
  const password = env.USER_PASSWORD ?? '';
  // 3. production must throw an error
  return { envName: name, baseUrl, user: env.USER_EMAIL || 'user@example.test', password };
}
