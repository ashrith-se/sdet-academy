import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './requirements.js';

// The facts live here too, so changing the starter cannot make a wrong answer pass.
const cents = (n) => Math.round(n * 100);

test('the two requirements that cannot be tested are named', () => {
  assert.ok(Array.isArray(answer.notTestable), 'notTestable must be a list of ids, for example ["R3", "R4"].');
  assert.deepEqual([...answer.notTestable].sort(), ['R10', 'R9'], 'You listed ' + JSON.stringify(answer.notTestable) + '. A requirement is testable when a test can say yes or no. "Fast", "easy" and "secure" have no number or rule, so no test can say yes or no. Look for the two like that.');
});

test('each untestable requirement has a good question for the product owner', () => {
  assert.ok(Array.isArray(answer.questions) && answer.questions.length === 2, 'Write exactly two questions, one for each untestable requirement. You wrote ' + (Array.isArray(answer.questions) ? answer.questions.length : 'none') + '.');
  const ids = answer.questions.map((q) => q.reqId).sort();
  assert.deepEqual(ids, ['R10', 'R9'], 'The questions must be for R9 and R10. You used ' + JSON.stringify(ids) + '.');
  for (const q of answer.questions) {
    const text = String(q.question ?? '').trim();
    assert.ok(text.length >= 15, 'The question for ' + q.reqId + ' is too short. Write a full question of at least 15 characters.');
    assert.ok(text.endsWith('?'), 'The question for ' + q.reqId + ' must end with a question mark.');
    assert.ok(!/^checkout (should|must)/i.test(text), 'The question for ' + q.reqId + ' repeats the requirement. Ask something new: a number, a limit or a rule.');
  }
  assert.notEqual(answer.questions[0].question.trim(), answer.questions[1].question.trim(), 'Write two different questions.');
});

test('the shipping and total examples follow R2 and R3', () => {
  const want = [
    { name: 'small cart', subtotal: 25, shipping: 5, total: 30 },
    { name: 'big cart', subtotal: 54, shipping: 0, total: 54 },
    { name: 'exactly fifty', subtotal: 50, shipping: 0, total: 50 },
    { name: 'one cent under fifty', subtotal: 49.99, shipping: 5, total: 54.99 },
  ];
  assert.ok(Array.isArray(answer.examples) && answer.examples.length === want.length, 'Keep the four examples in answer.examples.');
  for (const w of want) {
    const got = answer.examples.find((e) => e.name === w.name);
    assert.ok(got, 'The example "' + w.name + '" is missing.');
    assert.equal(cents(got.shipping), cents(w.shipping), 'Example "' + w.name + '": shipping is $5.00 only when the subtotal is UNDER $50.00. Exactly $50.00 is not under. You wrote ' + got.shipping + '.');
    assert.equal(cents(got.total), cents(w.total), 'Example "' + w.name + '": total = subtotal + shipping = ' + w.subtotal + ' + ' + w.shipping + '. You wrote ' + got.total + '.');
  }
});

test('the postcode examples follow R4', () => {
  const want = { TE1: false, 'TE1 1ST': true, 'TE1*1ST': false };
  assert.ok(Array.isArray(answer.postcodes) && answer.postcodes.length === 3, 'Keep the three postcodes in answer.postcodes.');
  for (const [value, valid] of Object.entries(want)) {
    const got = answer.postcodes.find((p) => p.value === value);
    assert.ok(got, 'The postcode "' + value + '" is missing.');
    assert.equal(got.valid, valid, 'Postcode "' + value + '": the rule is 4 to 10 letters, digits, spaces or dashes. Count the characters and check each one. You wrote ' + JSON.stringify(got.valid) + '. Use true or false.');
  }
});
