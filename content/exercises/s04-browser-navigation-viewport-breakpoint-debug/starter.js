// Debug mission: the boundaries are wrong and bad input is accepted.
export function deviceClass(width) {
  if (width <= 600) return 'mobile';
  if (width <= 1024) return 'tablet';
  return 'desktop';
}
