import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './explain.ts';

// The facts live in this hidden file too, so changing the starter cannot make a wrong answer pass.
const files = [
  'tests/shop.spec.ts', 'tests/login.spec.ts', 'pages/shop-page.ts', 'pages/login-page.ts', 'components/nav-bar.ts',
  'fixtures/index.ts', 'api/shop-api.ts', 'playwright.config.ts', 'docs/README.md',
];
const folderOf = (f: string) => (f.includes('/') ? f.split('/')[0] : 'root');
const decisionIds = ['api-setup', 'page-objects', 'one-browser'];
const trueWeakSpots = ['chromium-only', 'fixed-pauses'];
const falseWeakSpots: Record<string, string> = {
  'no-ci': 'The facts say the suite runs in a CI pipeline on every push. So "no-ci" is not a weakness here.',
  'real-data': 'The facts say all data is made up. So "real-data" is not a weakness here.',
};
const words = (s: unknown) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const sentence = (s: unknown) => words(s) >= 4;

test('the summary has at least three short sentences', () => {
  const text = String(answer.summary ?? '').trim();
  const parts = text.split(/[.!?]+\s+|[.!?]+$/).filter((s) => s.trim());
  assert.ok(parts.length >= 3, 'Write at least three sentences in the summary. You wrote ' + parts.length + '.');
  for (const s of parts) assert.ok(words(s) <= 30, 'A sentence is longer than 30 words: "' + s.trim().slice(0, 60) + '...". Split it.');
});

test('there are at least four layers and every file is in exactly one layer', () => {
  assert.ok(Array.isArray(answer.layers) && answer.layers.length >= 4, 'Write at least four layers.');
  const names = answer.layers.map((l) => l.name.trim());
  assert.ok(names.every(Boolean), 'Every layer needs a name.');
  assert.equal(new Set(names).size, names.length, 'Each layer needs its own name.');
  for (const l of answer.layers) {
    assert.ok(sentence(l.job), 'Layer "' + l.name + '": write what the layer is for in one full sentence (at least four words).');
    assert.ok(l.files.length > 0, 'Layer "' + l.name + '" has no files.');
  }
  const all = answer.layers.flatMap((l) => l.files);
  for (const f of files) assert.equal(all.filter((x) => x === f).length, 1, 'The file "' + f + '" must be in exactly one layer.');
  assert.equal(all.length, files.length, 'A layer lists a file that is not in the project. Use only the names from `files`.');
});

test('the files of one layer come from the same folder', () => {
  for (const l of answer.layers) {
    const groups = new Set(l.files.map(folderOf).filter((f) => f !== 'root' && f !== 'docs'));
    assert.ok(groups.size <= 1, 'Layer "' + l.name + '" mixes files from different folders: ' + JSON.stringify(l.files) + '. Files with one job sit in one folder.');
  }
});

test('the trade-off has an option, a cost and a reason that differ', () => {
  const t = answer.tradeoff;
  assert.ok(decisionIds.includes(t.decisionId), '"' + t.decisionId + '" is not a decision id. Use one of ' + JSON.stringify(decisionIds) + '.');
  for (const k of ['option', 'cost', 'reason'] as const) assert.ok(sentence(t[k]), 'tradeoff.' + k + ' needs a full sentence of at least four words.');
  assert.equal(new Set([t.option.trim(), t.cost.trim(), t.reason.trim()]).size, 3, 'The option, the cost and the reason must be three different sentences.');
  assert.ok(!/^(none|nothing|no cost|there is no)\b/i.test(t.cost.trim()), 'Every choice has a cost. Name what you give up.');
});

test('the limitation is a real weakness of this framework', () => {
  const l = answer.limitation;
  assert.ok(!(l.weakSpotId in falseWeakSpots), falseWeakSpots[l.weakSpotId]);
  assert.ok(trueWeakSpots.includes(l.weakSpotId), '"' + l.weakSpotId + '" is not on the menu. Choose one of ' + JSON.stringify(trueWeakSpots) + ' after you read the facts.');
  assert.ok(sentence(l.why) && sentence(l.nextStep), 'Write `why` and `nextStep` as full sentences of at least four words each.');
  assert.notEqual(l.why.trim(), l.nextStep.trim(), '`why` says what the weakness means. `nextStep` says what you will do. They must be different.');
});
