export type User = { id: number; email: string };

export const endpoints = { login: "/api/login", me: "/api/me", cart: "/api/cart" } as const satisfies Record<string, string>;
export const loginPath: "/api/login" = endpoints.login;

export function assertDefined<T>(value: T | undefined, name: string): asserts value is T {
  if (value === undefined) throw new Error(`${name} is not defined`);
}

export function emailOf(users: User[], id: number): string {
  const user = users.find((u) => u.id === id);
  assertDefined(user, `user ${id}`);
  return user.email;
}
