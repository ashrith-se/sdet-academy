// The "reporter" setting of playwright.config.
// Goal: a live list in the terminal, a JSON file, a JUnit XML file, and an HTML report.
export const reporter: [string, Record<string, string>?][] = [
  ['list'],
  ['json', { outputFile: 'results/report.json' }],
  // 👉 YOUR TURN: fix the next two lines. JUnit writes an XML file. The HTML report must never open by itself.
  ['junit', { outputFile: 'results/junit' }],
  ['html', { open: 'always' }],
];
