export function deviceClass(width) {
  if (typeof width !== 'number' || !Number.isFinite(width) || width <= 0) {
    throw new RangeError(`width must be a positive number, got ${width}`);
  }
  if (width < 600) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}
