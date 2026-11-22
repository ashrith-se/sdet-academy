function product(names, parameters) {
  let combos = [{}];
  for (const n of names) {
    const next = [];
    for (const c of combos) for (const v of parameters[n]) next.push({ ...c, [n]: v });
    combos = next;
  }
  return combos;
}

export function generatePairwise(parameters) {
  const names = Object.keys(parameters);
  if (names.length === 0) return [];
  const pairsOf = (combo) => {
    const keys = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) keys.push(`${names[i]}=${combo[names[i]]}|${names[j]}=${combo[names[j]]}`);
    return keys;
  };
  const all = product(names, parameters);
  if (names.length === 1) return all;
  const uncovered = new Set(all.flatMap(pairsOf));
  const result = [];
  while (uncovered.size > 0) {
    let best = all[0];
    let bestScore = -1;
    for (const c of all) {
      const score = pairsOf(c).filter((p) => uncovered.has(p)).length;
      if (score > bestScore) { best = c; bestScore = score; }
    }
    result.push(best);
    for (const p of pairsOf(best)) uncovered.delete(p);
  }
  return result;
}
