export interface AxeNode {
  target: string[];
}
export interface AxeRule {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical' | null;
  help: string;
  nodes: AxeNode[];
}
export interface AxeResult {
  violations: AxeRule[];
  passes: AxeRule[];
  incomplete: AxeRule[];
}

// A small result in the same shape that the axe tool gives. This is sample data.
// The academy does not run axe. The shape is the same: violations, passes, incomplete.
export const sample: AxeResult = {
  violations: [
    { id: 'label', impact: 'critical', help: 'Form elements must have labels',
      nodes: [{ target: ['#email'] }, { target: ['#password'] }] },
    { id: 'image-alt', impact: 'critical', help: 'Images must have alternate text',
      nodes: [{ target: ['img.logo'] }] },
    { id: 'color-contrast', impact: 'serious', help: 'Elements must have enough colour contrast',
      nodes: [{ target: ['.hint'] }] },
  ],
  passes: [{ id: 'document-title', impact: null, help: 'Page has a title', nodes: [{ target: ['html'] }] }],
  incomplete: [],
};

// Counts the broken ELEMENTS (nodes), not the broken rules.
// Example: the sample has 3 broken rules but 4 broken elements, so this must return 4.
export function countBrokenElements(result: AxeResult): number {
  let total = 0;
  for (const violation of result.violations) {
    // 👉 YOUR TURN: this adds 1 for each rule. Add the number of elements in the rule instead.
    total += violation.nodes.length;
  }
  return total;
}

// Done for you: the line a team would put in a report.
export function summary(result: AxeResult): string {
  const rules = result.violations.length;
  const elements = countBrokenElements(result);
  return `${elements} broken elements in ${rules} rules`;
}
