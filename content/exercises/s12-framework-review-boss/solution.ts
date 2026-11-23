// Mini boss: review a flawed framework. Choose a fix and a reason for each problem.
export const decisions: Record<string, { choice: string; reason: string }> = {
  d1: { choice: 'split-into-parts', reason: 'small-parts' },
  d2: { choice: 'web-first-assertion', reason: 'waits-for-state' },
  d3: { choice: 'move-check-to-test', reason: 'intent-in-test' },
  d4: { choice: 'environment-variable', reason: 'secrets-outside-code' },
};
