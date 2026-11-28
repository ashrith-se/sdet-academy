// Symptom: a user sets retries to 0 ("do not retry"), but the robot still retries 3 times.
// If retries is not given at all, the robot should retry 3 times.
export function retriesFrom(options) {
  // 👉 YOUR TURN: 0 is a real answer here. Change the operator so 0 is kept.
  return options.retries || 3;
}
