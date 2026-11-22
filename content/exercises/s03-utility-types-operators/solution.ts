export const config = { baseUrl: "http://localhost:4320", retries: 2, headless: true };

export type Config = typeof config;
export type ConfigKey = keyof Config;

export function readConfig(key: ConfigKey): Config[ConfigKey] {
  return config[key];
}

export function getField<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// ---- type tests: keep these lines ----
const user = { id: 7, email: "a@example.test" };
export const email: string = getField(user, "email");
export const id: number = getField(user, "id");
// @ts-expect-error "mail" is not a key of user
export const nope = getField(user, "mail");
// @ts-expect-error "timeout" is not a key of config
export const nope2 = readConfig("timeout");
