export const reporter = [
  ['list'],
  ['json', { outputFile: 'results/report.json' }],
  ['junit', { outputFile: 'results/junit.xml' }],
  ['html', { open: 'never' }],
];
