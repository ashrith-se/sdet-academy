// Quick win: read the base URL from the environment.
export function getBaseUrl(env) {
  return env.BASE_URL || 'http://127.0.0.1:4320';
}
