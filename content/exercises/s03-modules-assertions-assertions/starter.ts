export type User = { id: number; email: string };

export const endpoints = { login: "/api/login", me: 42, cart: "/api/cart" } as const satisfies Record<string, string>;
export const loginPath: "/api/login" = endpoints.login;

// TODO: make this an assertion function that throws when value is undefined
export function assertDefined<T>(value: T | undefined, name: string): void {}

export function emailOf(users: User[], id: number): string {
  const user = users.find((u) => u.id === id);
  assertDefined(user, `user ${id}`);
  return user.email;
}
