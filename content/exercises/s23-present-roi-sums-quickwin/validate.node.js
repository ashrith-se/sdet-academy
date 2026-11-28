import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roi } from './roi.js';
test('the example: 20 hours saved, 15 net, 4 months to break even', () => {
  const r = roi({ manualMinutes: 36, autoMinutes: 6, runsPerMonth: 40, buildHours: 60, maintenanceHours: 5 });
  assert.equal(r.savedHours, 20, '(36 - 6) x 40 / 60 = 20 hours. Subtract the minutes first, multiply by the runs, then divide by 60.');
  assert.equal(r.netHours, 15, 'Net hours = 20 saved - 5 maintenance = 15.');
  assert.equal(r.breakEvenMonths, 4, '60 build hours / 15 net hours = 4 months.');
});
test('another input gives its own numbers', () => {
  const r = roi({ manualMinutes: 50, autoMinutes: 5, runsPerMonth: 20, buildHours: 40, maintenanceHours: 3 });
  assert.equal(r.savedHours, 15, '(50 - 5) x 20 / 60 = 15 hours.');
  assert.equal(r.breakEvenMonths, 4, 'Net is 12 hours. 40 / 12 = 3.33, and rounded up that is 4 months.');
});
test('a test that costs more than it saves never pays back', () => {
  const r = roi({ manualMinutes: 30, autoMinutes: 10, runsPerMonth: 6, buildHours: 20, maintenanceHours: 3 });
  assert.equal(r.netHours, -1, 'Saved 2 hours minus 3 hours of maintenance is -1.');
  assert.equal(r.breakEvenMonths, null, 'When the net hours are zero or less, the break-even is null (it never pays back).');
});
