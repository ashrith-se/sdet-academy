export function finalPrice(price, discountPercent = 0, taxRate = 0.2) {
  if (!Number.isFinite(price) || price < 0) return null;
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) return null;
  const value = price * (1 - discountPercent / 100) * (1 + taxRate);
  return Math.round(value * 100) / 100;
}
