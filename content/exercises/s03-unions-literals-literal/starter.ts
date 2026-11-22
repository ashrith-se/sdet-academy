export type Outcome = "pass" | "fail";
export const results: Outcome[] = ["pass", "fial", "pass", "fail"];

// TODO: how many results are "fail"?
export function countFails(list: Outcome[]): number {
  return 0;
}

// TODO: make this an `as const` object (no enum needed)
export const Role = { Admin: "admin", Tester: "tester", Guest: "guest" };
export type Role = (typeof Role)[keyof typeof Role];
export const first: "admin" | "tester" | "guest" = Role.Admin;

// TODO: true only for the admin role
export function canDelete(role: Role): boolean {
  return false;
}
