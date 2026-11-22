export function shout(names: string[], prefix: string): string {
  const hit = names.find((n) => n.startsWith(prefix));
  if (hit === undefined) return "(none)";
  return hit.toUpperCase();
}
