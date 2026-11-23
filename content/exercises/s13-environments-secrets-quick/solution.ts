// Quick win: read the base URL from the environment.
export function getBaseUrl(env: Record<string, string | undefined>): string {
  return env.BASE_URL || 'http://127.0.0.1:4320';
}
