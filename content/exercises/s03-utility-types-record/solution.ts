export type Status = "pass" | "fail" | "skip";

export const labels: Record<Status, string> = { pass: "P", fail: "F", skip: "S" };

export function tally(results: Status[]): Record<Status, number> {
  const counts: Record<Status, number> = { pass: 0, fail: 0, skip: 0 };
  for (const r of results) counts[r] += 1;
  return counts;
}
