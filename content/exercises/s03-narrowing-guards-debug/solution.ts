export type LoginResponse = { token: string } | { error: string };

export function message(r: LoginResponse): string {
  if ("token" in r) return "Welcome back";
  return `Login failed: ${r.error}`;
}

export function itemsText(n: number | undefined): string {
  if (n === undefined) return "unknown";
  return n === 1 ? "1 item" : `${n} items`;
}

export function errorText(run: () => void): string {
  try {
    run();
    return "ok";
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}
