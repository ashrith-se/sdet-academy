import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './review.js';

// The planted problems live in this hidden file, so the supplied data in the learner file cannot be bent.
const truth = {
  'secret-in-config': { evidenceAny: ['token'], baseline: 1, direction: 'lower', risk: 20 },
  'sleeps-in-tests': { evidenceAny: ['waitForTimeout'], baseline: 14, direction: 'lower', risk: 16 },
  'ui-login-every-test': { evidenceAny: ['loginViaUi'], baseline: 38, direction: 'lower', risk: 12 },
  'single-worker': { evidenceAny: ['workers: 1', 'workers'], baseline: 42, direction: 'lower', risk: 12 },
  'quarantine-no-owner': { evidenceAny: ['search: autocomplete'], baseline: 1, direction: 'lower', risk: 9 },
  'no-trace': { evidenceAny: ["trace: 'off'", 'off'], baseline: 0, direction: 'higher', risk: 8 },
  'list-reporter-only': { evidenceAny: ["reporter: 'list'", 'list'], baseline: 0, direction: 'higher', risk: 6 },
};
const decoys = { 'retries-in-ci': 'Two retries in CI is a normal setting. No fact here shows that retries hide a flaky test. Do not report it.' };

function findings() {
  assert.ok(answer && Array.isArray(answer.findings), 'answer.findings must be a list of finding objects.');
  return answer.findings;
}

test('every finding uses a name from the menu, and the decoy is not reported', () => {
  for (const f of findings()) {
    assert.ok(f && typeof f.problemId === 'string', 'Each finding needs a problemId text from the menu.');
    assert.ok(!(f.problemId in decoys), '"' + f.problemId + '" is not a real problem. ' + decoys[f.problemId]);
    assert.ok(f.problemId in truth, '"' + f.problemId + '" is not a name on the menu. Use names from problemIds.');
  }
});

test('at least five different real problems are reported', () => {
  const ids = findings().map((f) => f.problemId).filter((id) => id in truth);
  assert.equal(new Set(ids).size, ids.length, 'Report each problem only once.');
  assert.ok(ids.length >= 5, 'You reported ' + ids.length + ' real problem(s). Report at least five. Read the config lines, the test facts and the quarantine list again.');
});

test('the evidence is a real value from the supplied data', () => {
  for (const f of findings()) {
    const t = truth[f.problemId];
    const text = String(f.evidence);
    assert.ok(t && t.evidenceAny.some((v) => text.includes(v)), f.problemId + ': the evidence "' + text + '" does not match the supplied data. Copy a real value from framework, for example: ' + JSON.stringify(t && t.evidenceAny) + '.');
  }
});

test('each improvement has the real baseline, a better target and a unit', () => {
  for (const f of findings()) {
    const t = truth[f.problemId];
    assert.ok(typeof f.fix === 'string' && f.fix.trim().split(/\s+/).length >= 3, f.problemId + ': write a fix of at least three words.');
    assert.notEqual(String(f.fix).trim(), String(f.evidence).trim(), f.problemId + ': the fix must be different from the evidence.');
    const m = f.measure;
    assert.ok(m && typeof m.baseline === 'number' && typeof m.target === 'number', f.problemId + ': measure needs numbers for baseline and target.');
    assert.ok(typeof m.unit === 'string' && m.unit.trim().length >= 3, f.problemId + ': measure needs a unit, for example "minutes per run".');
    assert.equal(m.baseline, t.baseline, f.problemId + ': the baseline must be the number in framework.measures (' + t.baseline + '). You wrote ' + m.baseline + '.');
    if (t.direction === 'lower') assert.ok(m.target < m.baseline, f.problemId + ': the target ' + m.target + ' must be LOWER than the baseline ' + m.baseline + '.');
    else assert.ok(m.target > m.baseline, f.problemId + ': the target ' + m.target + ' must be HIGHER than the baseline ' + m.baseline + '.');
  }
});

test('findings are ordered from the highest risk score to the lowest', () => {
  const scores = findings().filter((f) => f.problemId in truth).map((f) => truth[f.problemId].risk);
  for (let i = 1; i < scores.length; i++) {
    assert.ok(scores[i] <= scores[i - 1], 'Finding ' + (i + 1) + ' ("' + findings()[i].problemId + '", score ' + scores[i] + ') has a higher score than the one before it (' + scores[i - 1] + '). Put the biggest risk first. Scores are in framework.riskScores.');
  }
});
