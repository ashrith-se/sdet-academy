export type Status = "pass" | "fail" | "skip";

export const labels: Record<Status, string> = { pass: "P", fail: "F" };

// TODO: count each status; statuses that never occur must still be present with 0
export function tally(results: Status[]): Record<Status, number> {
  return { pass: 0, fail: 0 };
}
