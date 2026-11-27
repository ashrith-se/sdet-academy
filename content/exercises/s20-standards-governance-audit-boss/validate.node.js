import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './audit.js';

// The planted problems live in this hidden file, so the supplied data in the learner file cannot be bent.
// evidenceAny: the evidence must contain at least one of these exact values.
// direction: 'lower' means the target must be smaller than the baseline.
const truth = {
  'floating-version': { evidenceAny: ['latest', '*'], baseline: 2, direction: 'lower' },
  'committed-secret': { evidenceAny: ['.env'], baseline: 2, direction: 'lower' },
  'no-owner': { evidenceAny: ['tests/payments', 'tests/search', 'tests/orders'], baseline: 3, direction: 'lower' },
  'bad-file-names': { evidenceAny: ['Test1.js', 'new test final.spec.js', 'Search Copy.spec.js'], baseline: 3, direction: 'lower' },
  'no-onboarding-doc': { evidenceAny: ['README.md'], baseline: 120, direction: 'lower' },
  'no-review-rule': { evidenceAny: ['requiredApprovals', '0'], baseline: 0, direction: 'higher' },
};
const decoys = { 'caret-with-lockfile': 'The caret range ^9.0.0 is fine here, because a lockfile fixes the exact version. Do not report it.' };

function findings() {
  assert.ok(answer && Array.isArray(answer.findings), 'answer.findings must be a list of finding objects.');
  return answer.findings;
}

test('every finding uses a name from the menu, and no decoy is reported', () => {
  for (const f of findings()) {
    assert.ok(f && typeof f.problemId === 'string', 'Each finding needs a problemId text from the menu.');
    assert.ok(!(f.problemId in decoys), '"' + f.problemId + '" is not a real problem. ' + decoys[f.problemId]);
    assert.ok(f.problemId in truth, '"' + f.problemId + '" is not a name on the menu. Use names from problemIds.');
  }
});

test('at least five different real problems are reported', () => {
  const ids = findings().map((f) => f.problemId).filter((id) => id in truth);
  assert.equal(new Set(ids).size, ids.length, 'Report each problem only once.');
  assert.ok(ids.length >= 5, 'You reported ' + ids.length + ' real problem(s). Report at least five. Read repo again: versions, files, folders, README, merge rules.');
});

test('the evidence is a real value from the supplied data', () => {
  for (const f of findings()) {
    const t = truth[f.problemId];
    const text = String(f.evidence);
    assert.ok(t.evidenceAny.some((v) => text.includes(v)), f.problemId + ': the evidence "' + text + '" does not match the supplied data. Copy a real value from repo, for example one of: ' + JSON.stringify(t.evidenceAny) + '.');
  }
});

test('every finding has a fix and a measure with the real baseline and a better target', () => {
  for (const f of findings()) {
    const t = truth[f.problemId];
    assert.ok(typeof f.fix === 'string' && f.fix.trim().split(/\s+/).length >= 3, f.problemId + ': write a fix of at least three words.');
    assert.notEqual(String(f.fix).trim(), String(f.evidence).trim(), f.problemId + ': the fix must be different from the evidence. Evidence says what is wrong. The fix says what you will do.');
    const m = f.measure;
    assert.ok(m && typeof m.baseline === 'number' && typeof m.target === 'number', f.problemId + ': measure needs numbers for baseline and target.');
    assert.ok(typeof m.unit === 'string' && m.unit.trim().length >= 3, f.problemId + ': measure needs a unit, for example "unpinned packages".');
    assert.equal(m.baseline, t.baseline, f.problemId + ': the baseline must be the number in repo.measures (' + t.baseline + '). You wrote ' + m.baseline + '.');
    if (t.direction === 'lower') assert.ok(m.target < m.baseline, f.problemId + ': the target ' + m.target + ' must be LOWER than the baseline ' + m.baseline + '.');
    else assert.ok(m.target > m.baseline, f.problemId + ': the target ' + m.target + ' must be HIGHER than the baseline ' + m.baseline + '.');
  }
});
