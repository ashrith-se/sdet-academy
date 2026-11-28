import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './brief.js';

// The facts live here too, so changing the starter data cannot make a wrong answer pass.
const areas = [
  { id: 'balance-rules', likelihood: 4, impact: 5 },
  { id: 'card-limit-rule', likelihood: 3, impact: 4 },
  { id: 'provider-outage', likelihood: 2, impact: 5 },
  { id: 'expiry', likelihood: 3, impact: 3 },
  { id: 'page-messages', likelihood: 4, impact: 2 },
];
const tests = [
  { id: 't-balance-unit', area: 'balance-rules', level: 'unit', minutes: 2, flakyPercent: 0 },
  { id: 't-balance-api', area: 'balance-rules', level: 'api', minutes: 5, flakyPercent: 1 },
  { id: 't-limit-api', area: 'card-limit-rule', level: 'api', minutes: 4, flakyPercent: 1 },
  { id: 't-limit-e2e', area: 'card-limit-rule', level: 'e2e', minutes: 11, flakyPercent: 6 },
  { id: 't-outage-api', area: 'provider-outage', level: 'api', minutes: 5, flakyPercent: 2 },
  { id: 't-outage-e2e', area: 'provider-outage', level: 'e2e', minutes: 13, flakyPercent: 4 },
  { id: 't-expiry-api', area: 'expiry', level: 'api', minutes: 4, flakyPercent: 1 },
  { id: 't-messages-e2e', area: 'page-messages', level: 'e2e', minutes: 9, flakyPercent: 5 },
];
const budget = 25;
const score = (a) => a.likelihood * a.impact;
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean);

function chosen() {
  assert.ok(Array.isArray(answer.selected) && answer.selected.length > 0, 'answer.selected must be a list of test ids. It is empty now.');
  assert.equal(new Set(answer.selected).size, answer.selected.length, 'Each test id may appear only once in selected.');
  return answer.selected.map((id) => {
    const t = tests.find((x) => x.id === id);
    assert.ok(t, '"' + id + '" is not a candidate test. Use ids from candidateTests, for example t-balance-unit.');
    return t;
  });
}

test('the selected tests fit the 25 minute budget and the flaky limit', () => {
  const list = chosen();
  const total = list.reduce((n, t) => n + t.minutes, 0);
  const flaky = list.reduce((n, t) => n + t.flakyPercent, 0);
  assert.ok(total <= budget, 'Your tests take ' + total + ' minutes. The budget is ' + budget + '.');
  assert.ok(flaky <= 6, 'The flaky percentages add up to ' + flaky + '. The limit is 6. End-to-end tests are the most flaky. Prefer api and unit tests.');
});

test('end-to-end tests take half of the minutes or less', () => {
  const list = chosen();
  const total = list.reduce((n, t) => n + t.minutes, 0);
  const e2e = list.filter((t) => t.level === 'e2e').reduce((n, t) => n + t.minutes, 0);
  assert.ok(e2e <= total / 2, 'End-to-end tests take ' + e2e + ' of ' + total + ' minutes. Keep them to half or less.');
});

test('every area with a risk score of 10 or more has a test', () => {
  const covered = new Set(chosen().map((t) => t.area));
  for (const a of areas.filter((x) => score(x) >= 10)) {
    assert.ok(covered.has(a.id), 'The area "' + a.id + '" has a risk score of ' + score(a) + ' but no selected test. Cover the high risks first.');
  }
});

test('the highest-risk area is tested at two levels', () => {
  const top = [...areas].sort((a, b) => score(b) - score(a))[0];
  const levels = new Set(chosen().filter((t) => t.area === top.id).map((t) => t.level));
  assert.ok(levels.size >= 2, 'The top risk is "' + top.id + '" (score ' + score(top) + '). Test it at two levels. You have: ' + JSON.stringify([...levels]));
});

test('totalMinutes is the real sum', () => {
  const total = chosen().reduce((n, t) => n + t.minutes, 0);
  assert.equal(answer.totalMinutes, total, 'You wrote ' + answer.totalMinutes + ' but your tests add up to ' + total + '. Work the number out. An interviewer will check it.');
});

test('the outside provider is faked and our own server is tested for real', () => {
  assert.ok(Array.isArray(answer.mocked) && answer.mocked.includes('giftcard-provider'), 'Fake giftcard-provider: it is outside our control, slow and it costs money.');
  assert.ok(!answer.mocked.includes('orders-api'), 'Do not fake orders-api. It is our own local server, and faking it means the test no longer tests it.');
  assert.ok(Array.isArray(answer.realLocal) && answer.realLocal.includes('orders-api'), 'List orders-api in realLocal: it is tested for real on the local machine.');
});

test('the data plan has a set-up sentence and a clean-up sentence that names the reset call', () => {
  const d = answer.dataPlan || {};
  assert.ok(typeof d.setup === 'string' && d.setup.trim().length >= 20, 'dataPlan.setup needs one sentence (at least 20 characters): how each test makes its own data.');
  assert.ok(typeof d.cleanup === 'string' && d.cleanup.trim().length >= 20, 'dataPlan.cleanup needs one sentence (at least 20 characters).');
  assert.match(d.cleanup, /reset/i, 'The practice app has one clean-up call: POST /__reset. Name it.');
});

test('there are at least two trade-offs, each with a benefit and a cost', () => {
  assert.ok(Array.isArray(answer.tradeOffs) && answer.tradeOffs.length >= 2, 'Write at least two trade-offs.');
  const choices = new Set();
  for (const t of answer.tradeOffs) {
    for (const k of ['choice', 'benefit', 'cost']) {
      assert.ok(typeof t[k] === 'string' && t[k].trim().length >= 15, 'Every trade-off needs a "' + k + '" of at least 15 characters. A choice without a cost is not a trade-off.');
    }
    choices.add(t.choice.trim().toLowerCase());
  }
  assert.equal(choices.size, answer.tradeOffs.length, 'Each trade-off must be a different choice.');
});

test('known gaps list exactly the uncovered areas, each with a reason', () => {
  const covered = new Set(chosen().map((t) => t.area));
  const uncovered = areas.map((a) => a.id).filter((id) => !covered.has(id)).sort();
  assert.ok(Array.isArray(answer.knownGaps), 'knownGaps must be a list.');
  const listed = answer.knownGaps.map((g) => g.areaId).sort();
  assert.deepEqual(listed, uncovered, 'knownGaps must name every uncovered area and no covered area. Uncovered in your plan: ' + JSON.stringify(uncovered) + '. You listed: ' + JSON.stringify(listed) + '.');
  for (const g of answer.knownGaps) {
    assert.ok(typeof g.reason === 'string' && g.reason.trim().length >= 15, 'Give a reason (at least 15 characters) for the gap "' + g.areaId + '".');
  }
});

test('the spoken outline has the five sections in the right order and adds up to 5 minutes', () => {
  const order = ['context', 'risks', 'approach', 'trade-offs', 'limits'];
  assert.ok(Array.isArray(answer.outline), 'outline must be a list.');
  assert.deepEqual(answer.outline.map((o) => o.section), order, 'The sections must be exactly ' + order.join(', ') + ', in this order. You wrote: ' + JSON.stringify(answer.outline.map((o) => o.section)));
  for (const o of answer.outline) assert.ok(Number.isInteger(o.minutes) && o.minutes >= 1, 'Section "' + o.section + '" needs a whole number of minutes, at least 1.');
  const sum = answer.outline.reduce((n, o) => n + o.minutes, 0);
  assert.equal(sum, 5, 'The minutes of the outline add up to ' + sum + '. A short spoken answer takes 5 minutes.');
});

test('the opening sentence is short and names the real numbers', () => {
  const list = chosen();
  const total = list.reduce((n, t) => n + t.minutes, 0);
  assert.ok(typeof answer.opening === 'string' && words(answer.opening).length >= 8, 'Write an opening of at least 8 words.');
  assert.ok(words(answer.opening).length <= 30, 'Your opening has ' + words(answer.opening).length + ' words. Keep it to 30 words or fewer. A long first sentence loses the listener.');
  const numbers = (answer.opening.match(/\d+/g) || []).map(Number);
  assert.ok(numbers.includes(list.length), 'The opening must say how many tests you chose (' + list.length + ') as digits.');
  assert.ok(numbers.includes(total), 'The opening must say the total minutes (' + total + ') as digits.');
});
