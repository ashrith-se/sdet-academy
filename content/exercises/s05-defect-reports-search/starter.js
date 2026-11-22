// report.js - a defect report, written so that a stranger can reproduce it.
export const report = {
  title: 'Search broken',
  environment: { app: '' },
  stepsToReproduce: ['Search for something'],
  requests: [],
  expected: { status: 200 },
  actual: { status: 200 },
  severity: '',
  severityReason: '',
  priority: '',
};
