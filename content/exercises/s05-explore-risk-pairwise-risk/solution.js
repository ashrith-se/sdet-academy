export function rankRisks(features) {
  return [...features]
    .sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact || b.impact - a.impact || a.name.localeCompare(b.name))
    .map((f) => f.name);
}
