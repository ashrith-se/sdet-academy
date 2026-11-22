import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './qaqc.js';

const rubric = {
  a1: ['QA', 'A definition of done and a review checklist improve HOW the team works and prevent defects: process, so QA.'],
  a2: ['QC', 'Running tests on a specific build and recording failures checks the PRODUCT: QC.'],
  a3: ['QA', 'A retrospective that changes how bugs are triaged improves the PROCESS: QA.'],
  a4: ['QC', 'Inspecting the delivered feature against acceptance criteria examines the PRODUCT: QC.'],
  a5: ['QA', 'Training developers to write testable requirements prevents defects at the source: QA.'],
  a6: ['QC', 'An exploratory session probes the actual product to find defects: QC.'],
};
for (const [id, [want, why]] of Object.entries(rubric)) {
  test('activity ' + id + ' is classified as ' + want, () => {
    assert.equal(answers[id], want, 'Activity ' + id + ' should be ' + want + '. ' + why);
  });
}
