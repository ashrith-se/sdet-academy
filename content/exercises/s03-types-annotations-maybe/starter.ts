export function shout(names: string[], prefix: string): string {
  const hit = names.find((n) => n.startsWith(prefix));
  // TODO: handle the case where nothing was found
  return hit.toUpperCase();
}
