import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan } from './couponPlan.js';

const TYPES = ['positive', 'negative', 'boundary'];
const LEVELS = ['unit', 'api', 'e2e', 'manual'];

test('there are at least 3 real clarifying questions', () => {
  assert.ok(Array.isArray(plan.questions), 'plan.questions must be an array.');
  const good = plan.questions.filter((q) => typeof q === 'string' && q.trim().length >= 15 && q.trim().endsWith('?'));
  assert.ok(good.length >= 3, 'Write at least 3 clarifying questions (15+ characters, ending with "?"). You have ' + good.length + '. Good testers question the requirement before building tests.');
});
test('there are 6 to 12 well-formed scenarios with unique names', () => {
  const s = plan.scenarios;
  assert.ok(Array.isArray(s) && s.length >= 6 && s.length <= 12, 'Write 6 to 12 scenarios (you have ' + (Array.isArray(s) ? s.length : 0) + ').');
  for (const x of s) {
    assert.ok(typeof x.name === 'string' && x.name.trim().length >= 10, 'Every scenario needs a descriptive name (10+ characters).');
    assert.ok(TYPES.includes(x.type), '"' + x.name + '": type must be one of ' + TYPES.join(', ') + '.');
    assert.ok(LEVELS.includes(x.level), '"' + x.name + '": level must be one of ' + LEVELS.join(', ') + '.');
    assert.equal(typeof x.automate, 'boolean', '"' + x.name + '": automate must be true or false.');
  }
  assert.equal(new Set(s.map((x) => x.name)).size, s.length, 'Scenario names must be unique.');
});
test('all three types are covered', () => {
  for (const t of TYPES) assert.ok(plan.scenarios.some((x) => x.type === t), 'No ' + t + ' scenario yet: a balanced plan has positive, negative AND boundary scenarios.');
});
test('boundary scenarios are never end-to-end', () => {
  for (const x of plan.scenarios.filter((y) => y.type === 'boundary')) assert.notEqual(x.level, 'e2e', '"' + x.name + '" is a boundary check: edges are cheap and precise at unit or api level, not in a browser.');
});
test('at most one e2e scenario, and it is the positive main journey', () => {
  const e2e = plan.scenarios.filter((x) => x.level === 'e2e');
  assert.ok(e2e.length <= 1, 'You have ' + e2e.length + ' e2e scenarios. Keep ONE end-to-end journey; the pyramid pushes the rest down.');
  for (const x of e2e) assert.equal(x.type, 'positive', 'The one e2e scenario should be the positive main journey.');
});
test('at least two unit scenarios', () => {
  assert.ok(plan.scenarios.filter((x) => x.level === 'unit').length >= 2, 'Business rules like the discount belong in unit tests: add at least two unit scenarios.');
});
test('exploratory work is planned and marked as not automated; everything else is automated', () => {
  const manual = plan.scenarios.filter((x) => x.level === 'manual');
  assert.ok(manual.length >= 1, 'Plan at least one manual (exploratory) scenario.');
  for (const x of plan.scenarios) {
    assert.equal(x.automate, x.level !== 'manual', '"' + x.name + '": manual scenarios have automate false, all other levels have automate true.');
  }
});
