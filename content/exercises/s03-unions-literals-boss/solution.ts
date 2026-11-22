export type Priority = "low" | "medium" | "high";
export type Bug = { id: string; title: string } & { priority: Priority };

const rank = { low: 0, medium: 1, high: 2 };

export function escalate(p: Priority): Priority {
  if (p === "low") return "medium";
  return "high";
}

export function sortByPriority(bugs: Bug[]): Bug[] {
  return [...bugs].sort((a, b) => rank[b.priority] - rank[a.priority]);
}

export function normaliseId(raw: string | number): string {
  if (typeof raw === "number") return `BUG-${String(raw).padStart(3, "0")}`;
  return raw.trim().toUpperCase();
}
