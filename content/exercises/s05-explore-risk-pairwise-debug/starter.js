// uncovered.js
// Return the value pairs that NO test covers, as 'p1=v1 & p2=v2' (parameters in listed order).
export function uncoveredPairs(parameters, tests) {
  const names = Object.keys(parameters);
  const missing = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 2; j < names.length; j++) {
      for (const a of parameters[names[i]]) {
        for (const b of parameters[names[j]]) {
          const covered = tests.some((t) => t[names[i]] === a && t[names[j]] === b);
          if (!covered) missing.push(`${names[i]}=${a} & ${names[j]}=${b}`);
        }
      }
    }
  }
  return missing;
}
