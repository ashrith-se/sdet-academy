export const config = { baseUrl: "http://localhost:4320", retries: 2, headless: true };

// TODO: derive these two types from the config value
export type Config = unknown;
export type ConfigKey = string;

export function readConfig(key: ConfigKey): Config[ConfigKey] {
  return config[key];
}

// TODO: generic getField with K extends keyof T, returning T[K]
export function getField(obj: unknown, key: string): unknown {
  return undefined;
}

// ---- type tests: keep these lines ----
const user = { id: 7, email: "a@example.test" };
export const email: string = getField(user, "email");
export const id: number = getField(user, "id");
// @ts-expect-error "mail" is not a key of user
export const nope = getField(user, "mail");
// @ts-expect-error "timeout" is not a key of config
export const nope2 = readConfig("timeout");
