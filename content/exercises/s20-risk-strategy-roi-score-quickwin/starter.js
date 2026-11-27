// A risk has a likelihood (1-5) and an impact (1-5).
// Risk score = likelihood x impact. A higher score means: test this area first.
export function riskScore(risk) {
  // 👉 YOUR TURN: the rule is likelihood TIMES impact. Change the + to a *.
  return risk.likelihood + risk.impact;
}
