export function planRun(tests, changedArea) {
  const smoke = [];
  const sanity = [];
  const regression = [];
  for (const t of tests) {
    if (t.critical) smoke.push(t.id);
    else if (t.area === changedArea) sanity.push(t.id);
    else regression.push(t.id);
  }
  return { smoke, sanity, regression };
}
