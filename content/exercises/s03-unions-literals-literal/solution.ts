export type Outcome = "pass" | "fail";
export const results: Outcome[] = ["pass", "fail", "pass", "fail"];

export function countFails(list: Outcome[]): number {
  return list.filter((r) => r === "fail").length;
}

export const Role = { Admin: "admin", Tester: "tester", Guest: "guest" } as const;
export type Role = (typeof Role)[keyof typeof Role];
export const first: "admin" | "tester" | "guest" = Role.Admin;

export function canDelete(role: Role): boolean {
  return role === Role.Admin;
}
