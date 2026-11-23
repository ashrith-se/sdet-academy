export const reporter: [string, Record<string, string>?][] = [
  ['list'],
  ['json', { outputFile: 'results/report.json' }],
  ['junit', { outputFile: 'results/junit.xml' }],
  ['html', { open: 'never' }],
];
