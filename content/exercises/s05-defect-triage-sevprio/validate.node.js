import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './triage.js';

const rubric = {
  d1: ['critical', 'high', 'No customer can pay: the core flow is blocked (critical) and it is urgent for the business (high).'],
  d2: ['trivial', 'high', 'Nothing is broken technically (trivial) but the misspelled name before a press demo is urgent (high). Severity and priority differ!'],
  d3: ['critical', 'low', 'A server crash is critical technically, but a feature about to be deleted makes it low priority.'],
  d4: ['trivial', 'low', 'A slightly different colour is cosmetic and nobody is waiting for it.'],
  d5: ['minor', 'medium', 'The feature works and has an easy workaround (sorting): minor. Worth fixing in this release: medium.'],
  d6: ['major', 'high', 'A feature is wrong without a workaround (major) and costs money every hour (high).'],
};
for (const [id, [sev, pri, why]] of Object.entries(rubric)) {
  test('defect ' + id + ' is ' + sev + ' severity and ' + pri + ' priority', () => {
    assert.ok(answers[id], 'There is no answer for ' + id + '.');
    assert.equal(answers[id].severity, sev, 'Severity of ' + id + ' should be ' + sev + '. ' + why);
    assert.equal(answers[id].priority, pri, 'Priority of ' + id + ' should be ' + pri + '. ' + why);
  });
}
