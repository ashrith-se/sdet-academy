// A good log line has a label AND the value.
// Lists and objects need JSON.stringify. Without it they print as "[object Object]".
export function logLine(label: string, value: unknown): string {
  // 👉 YOUR TURN: return the label, then ": ", then the value written with JSON.stringify.
  return label;
}
