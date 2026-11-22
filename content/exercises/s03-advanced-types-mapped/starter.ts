// TODO: replace each `unknown` with a mapped type over keyof T
export type Flags<T> = unknown;
export type Nullable<T> = unknown;

export function allOff<T extends object>(obj: T): Flags<T> {
  const out: Record<string, boolean> = {};
  for (const key of Object.keys(obj)) out[key] = false;
  return out as Flags<T>;
}

// ---- type tests: keep these lines ----
interface Settings {
  dark: boolean;
  fontSize: number;
}
export const flags: Flags<Settings> = { dark: true, fontSize: false };
// @ts-expect-error every key of Settings is required in Flags<Settings>
export const missing: Flags<Settings> = { dark: true };
export const maybe: Nullable<Settings> = { dark: null, fontSize: 12 };
// @ts-expect-error Nullable allows null, not undefined
export const notAllowed: Nullable<Settings> = { dark: undefined, fontSize: 1 };
