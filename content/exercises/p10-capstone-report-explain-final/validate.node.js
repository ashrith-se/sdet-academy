import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './final-assessment.js';

// The facts live here too, so changing the starter cannot make a wrong answer pass.
const files = [
  'tests/checkout.ui.spec.ts',
  'tests/checkout.api.spec.ts',
  'tests/products.mock.spec.ts',
  'helpers/api-setup.ts',
  'helpers/data.ts',
  'playwright.config.ts',
  'docs/strategy.md',
  'docs/report.md',
];
const layerOf = (f) => (f.startsWith('tests/') ? 'tests' : f.startsWith('helpers/') ? 'helpers' : f.startsWith('docs/') ? 'docs' : 'config');
const decisionIds = ['api-setup', 'one-worker', 'mock-failures', 'reset', 'few-e2e'];
const truth = {
  'Every testable requirement has a test or a named gap.': 'yes',
  'The data is made up and no real person is in it.': 'yes',
  'The tests ran in three browsers.': 'no',
  'The tests ran in a real CI pipeline.': 'no',
  'Every failure in the run is fixed or explained.': 'partly',
  'The report numbers equal the run data.': 'yes',
  'Each test cleans up after itself.': 'yes',
};
const sentence = (s) => typeof s === 'string' && s.trim().length >= 20 && /\s/.test(s.trim());

test('each layer has a name, a job and files, and every file is in exactly one layer', () => {
  assert.ok(Array.isArray(answer.layers) && answer.layers.length >= 3, 'Write at least three layers.');
  const names = answer.layers.map((l) => l.name);
  assert.equal(new Set(names).size, names.length, 'Each layer needs its own name.');
  for (const l of answer.layers) {
    assert.ok(sentence(l.job), 'Layer "' + l.name + '": write what the layer is for in one full sentence (at least 20 characters).');
    assert.ok(Array.isArray(l.files) && l.files.length > 0, 'Layer "' + l.name + '" has no files. Every layer needs at least one file.');
  }
  const all = answer.layers.flatMap((l) => l.files);
  for (const f of files) {
    const n = all.filter((x) => x === f).length;
    assert.equal(n, 1, 'The file "' + f + '" appears in ' + n + ' layers. Every file must be in exactly one layer.');
  }
  assert.equal(all.length, files.length, 'A layer lists a file that is not in the project. Use only the names from `files`.');
});

test('the files sit in the layer that fits their folder', () => {
  for (const l of answer.layers) {
    const groups = new Set(l.files.map(layerOf));
    assert.equal(groups.size, 1, 'Layer "' + l.name + '" mixes files from different folders: ' + JSON.stringify(l.files) + '. Files with the same job sit in the same folder: tests, helpers, config or docs.');
  }
});

test('at least three trade-offs, each with an option, a cost and a reason', () => {
  assert.ok(Array.isArray(answer.tradeOffs) && answer.tradeOffs.length >= 3, 'Explain at least three decisions in tradeOffs.');
  const ids = answer.tradeOffs.map((t) => t.decisionId);
  assert.equal(new Set(ids).size, ids.length, 'Use each decision only once.');
  for (const t of answer.tradeOffs) {
    assert.ok(decisionIds.includes(t.decisionId), '"' + t.decisionId + '" is not a decision id. Use one of ' + JSON.stringify(decisionIds) + '.');
    for (const field of ['option', 'cost', 'reason']) {
      assert.ok(sentence(t[field]), 'Trade-off "' + t.decisionId + '": "' + field + '" needs a full sentence (at least 20 characters).');
    }
    assert.ok(!/^(none|nothing|no cost|there is no)\b/i.test(t.cost.trim()), 'Trade-off "' + t.decisionId + '": every choice has a cost. Name what you give up.');
    assert.equal(new Set([t.option.trim(), t.cost.trim(), t.reason.trim()]).size, 3, 'Trade-off "' + t.decisionId + '": option, cost and reason must be three different sentences.');
  }
});

test('the self-review is honest', () => {
  assert.ok(Array.isArray(answer.selfReview) && answer.selfReview.length === Object.keys(truth).length, 'Keep all seven items in selfReview.');
  for (const [item, want] of Object.entries(truth)) {
    const row = answer.selfReview.find((r) => r.item === item);
    assert.ok(row, 'The item "' + item + '" is missing. Do not change the item text.');
    assert.equal(row.answer, want, 'Item "' + item + '": the runFacts say the answer is "' + want + '". You wrote ' + JSON.stringify(row.answer) + '. A self-review that flatters the work is worse than none.');
    assert.ok(sentence(row.evidence), 'Item "' + item + '": add one full sentence of evidence from the runFacts.');
  }
});

test('the architecture explanation has at least three sentences', () => {
  const text = String(answer.explanation ?? '').trim();
  const sentences = text.split(/[.!?]+\s+|[.!?]+$/).filter((s) => s.trim().length > 0);
  assert.ok(text.length >= 150 && sentences.length >= 3, 'Write at least three sentences (about 150 characters) that explain the architecture to a new teammate. You wrote ' + sentences.length + ' sentence(s).');
  for (const s of sentences) {
    assert.ok(s.trim().split(/\s+/).length <= 30, 'One sentence is longer than 30 words: "' + s.trim().slice(0, 60) + '...". Split it. Short sentences are easier to follow.');
  }
});
