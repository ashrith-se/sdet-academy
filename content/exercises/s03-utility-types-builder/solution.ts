export interface User {
  id: number;
  email: string;
  name: string;
  admin: boolean;
}

export const defaultUser: User = { id: 1, email: "user@example.test", name: "Test User", admin: false };

export function makeUser(overrides: Partial<User> = {}): User {
  return { ...defaultUser, ...overrides };
}

export type UserSummary = Pick<User, "id" | "email">;
export type NewUser = Omit<User, "id">;

export function summary(u: User): UserSummary {
  return { id: u.id, email: u.email };
}

export function register(n: NewUser, id: number): User {
  return { ...n, id };
}

export function lock(u: User): Readonly<User> {
  return Object.freeze({ ...u });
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
