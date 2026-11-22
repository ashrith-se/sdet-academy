export interface User {
  id: number;
  email: string;
  name: string;
}

export type Contact = Pick<User, "id" | "mail">;

export function contactOf(u: User): Contact {
  return { id: u.id, email: u.email };
}

export function updateUser(u: User, changes: Partial<User>): User {
  return changes;
}

export type Role = "admin" | "tester" | "guest";
export const defaults: Record<Role, number> = { admin: 3, tester: 2 };

export const team: Readonly<{ name: string; members: string[] }> = { name: "QA", members: ["ada"] };
team.name = "Quality";
