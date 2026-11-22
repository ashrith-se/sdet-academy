// risk.js
// features: [{ name, likelihood (1-5), impact (1-5) }]
// Return the names, riskiest first. risk = likelihood * impact.
// Ties: higher impact first, then alphabetical by name. Do not modify the input array.
export function rankRisks(features) {
  // TODO
  return features.map((f) => f.name);
}
