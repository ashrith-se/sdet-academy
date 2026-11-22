export function uncoveredPairs(parameters, tests) {
  const names = Object.keys(parameters);
  const missing = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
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
