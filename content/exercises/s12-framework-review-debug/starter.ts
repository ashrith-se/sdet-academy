// Debug mission: a refactor that must not change behaviour.

// The OLD version. It is correct. Do not change it.
export function shippingCost(total: number): number {
  if (total >= 50) return 0;
  if (total >= 20) return 3;
  return 5;
}

// The NEW version, written as a table of rules.
export function newShippingCost(total: number): number {
  const rules = [
    { min: 50, cost: 0 },
    { min: 20, cost: 3 },
    { min: 0, cost: 5 },
  ];
  for (const rule of rules) {
    // 👉 YOUR TURN: this line is not the same rule as the old code.
    if (total > rule.min) return rule.cost;
  }
  return 5;
}
