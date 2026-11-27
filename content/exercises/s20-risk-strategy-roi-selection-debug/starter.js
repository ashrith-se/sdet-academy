// Choose the tests to run in a time budget. Highest risk first.
// tests look like { id: 'checkout-pay', risk: 20, minutes: 10 }
export function pickTests(tests, budgetMinutes) {
  const sorted = [...tests].sort((a, b) => a.risk - b.risk);
  const chosen = [];
  let used = 0;
  for (const t of sorted) {
    if (used + t.minutes > budgetMinutes) {
      break;
    }
    chosen.push(t.id);
    used += t.minutes;
  }
  return chosen;
}
