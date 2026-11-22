export function longestPassStreak(results) {
  let best = 0;
  let current = 0;
  for (const r of results) {
    if (r === 'pass') {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }
  return best;
}
