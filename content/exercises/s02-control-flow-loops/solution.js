export function firstFailIndex(results) {
  for (let i = 0; i < results.length; i++) {
    if (results[i] === 'fail') return i;
  }
  return -1;
}

export function countdown(n) {
  const out = [];
  let i = n;
  while (i > 0) {
    out.push(i);
    i--;
  }
  return out;
}
