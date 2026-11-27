// A risk has a likelihood (1-5) and an impact (1-5).
// Risk score = likelihood x impact. A higher score means: test this area first.
export function riskScore(risk) {
  return risk.likelihood * risk.impact;
}
