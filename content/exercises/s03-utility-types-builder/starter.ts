export interface User {
  id: number;
  email: string;
  name: string;
  admin: boolean;
}

export const defaultUser: User = { id: 1, email: "user@example.test", name: "Test User", admin: false };

// TODO: overrides should be a Partial<User> (every field optional)
export function makeUser(overrides: User = defaultUser): User {
  return { ...defaultUser, ...overrides };
}

// TODO: define UserSummary with Pick and NewUser with Omit
export type UserSummary = User;
export type NewUser = User;

export function summary(u: User): UserSummary {
  return u;
}

export function register(n: NewUser, id: number): User {
  return { ...n, id };
}

// TODO: return a Readonly<User>
export function lock(u: User): User {
  return u;
}

// ---- type tests: keep these lines ----
export const quick = makeUser({ email: "quick@example.test" });
// @ts-expect-error a typo in an override field must be rejected
export const typo = makeUser({ emial: "x" });
export const s: UserSummary = { id: 1, email: "a@example.test" };
export const nu: NewUser = { email: "a@example.test", name: "A", admin: true };
// (never called: it only exists so the compiler can check it)
export function neverRuns(): void {
  const locked = lock(defaultUser);
  // @ts-expect-error a locked user cannot be changed
  locked.name = "changed";
}
