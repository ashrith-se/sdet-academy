export type Severity = "low" | "medium" | "high";

export interface Ticket {
  id: number;
  title: string;
  severity: Severity;
  assignee?: string;
}

export const tickets: Ticket[] = [
  { id: 1, title: "Login fails", severity: "high", assignee: "ada" },
  { id: 2, title: "Typo on cart", severity: "minor" },
  { id: "3", title: "Slow search", severity: "medium" },
];

export function assigneeOf(t: Ticket): string {
  return t.assignee.toUpperCase();
}

export function bySeverity(list: Ticket[], s: Severity): Ticket[] {
  return list.filter((t) => t.severty === s);
}

export function titles(list: Ticket[]): string {
  return list.map((t) => t.title);
}

export function escalate(t: Ticket, to: string): Ticket {
  return { ...t, severity: to };
}
