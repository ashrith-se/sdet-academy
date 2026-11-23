// Quick win: read the base URL from the environment.
export function getBaseUrl(env: Record<string, string | undefined>): string {
  // 👉 YOUR TURN: replace 'TODO' with the default address.
  return env.BASE_URL || 'TODO';
}
