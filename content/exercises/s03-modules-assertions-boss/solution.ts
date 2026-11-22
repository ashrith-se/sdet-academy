export interface Settings {
  baseUrl: string;
  retries: number;
  headless: boolean;
}

export function assertDefined<T>(value: T | undefined, name: string): asserts value is T {
  if (value === undefined) throw new Error(`${name} is required`);
}

export function loadSettings(env: Record<string, string | undefined>): Settings {
  const baseUrl = env.BASE_URL === "" ? undefined : env.BASE_URL;
  assertDefined(baseUrl, "BASE_URL");

  let retries = 2;
  const rawRetries = env.RETRIES;
  if (rawRetries !== undefined) {
    const n = Number(rawRetries);
    if (rawRetries.trim() === "" || !Number.isInteger(n) || n < 0) throw new Error("RETRIES must be a whole number >= 0");
    retries = n;
  }

  let headless = true;
  const rawHeadless = env.HEADLESS;
  if (rawHeadless !== undefined) {
    if (rawHeadless === "true") headless = true;
    else if (rawHeadless === "false") headless = false;
    else throw new Error("HEADLESS must be true or false");
  }

  return { baseUrl, retries, headless };
}
