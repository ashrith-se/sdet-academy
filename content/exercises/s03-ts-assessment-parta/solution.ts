export type Severity = "low" | "medium" | "high";

export interface Ticket {
  id: number;
  title: string;
  severity: Severity;
  assignee?: string;
}

export const tickets: Ticket[] = [
  { id: 1, title: "Login fails", severity: "high", assignee: "ada" },
  { id: 2, title: "Typo on cart", severity: "low" },
  { id: 3, title: "Slow search", severity: "medium" },
];

export function assigneeOf(t: Ticket): string {
  return t.assignee === undefined ? "UNASSIGNED" : t.assignee.toUpperCase();
}

export function bySeverity(list: Ticket[], s: Severity): Ticket[] {
  return list.filter((t) => t.severity === s);
}

export function titles(list: Ticket[]): string {
  return list.map((t) => t.title).join(", ");
}

export function escalate(t: Ticket, to: Severity): Ticket {
  return { ...t, severity: to };
}
