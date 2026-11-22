import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './usernameCases.js';

const reference = (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{2,14}$/.test(v);
const bugs = {
  'minimum length is 4 instead of 3': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{3,14}$/.test(v),
  'minimum length is 2 instead of 3': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{1,14}$/.test(v),
  'maximum length is 16 instead of 15': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{2,15}$/.test(v),
  'maximum length is 14 instead of 15': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{2,13}$/.test(v),
  'a leading digit is allowed': (v) => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9_]{2,14}$/.test(v),
  'a hyphen is allowed': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_-]{2,14}$/.test(v),
  'underscore is rejected': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9]{2,14}$/.test(v),
  'surrounding spaces are trimmed before checking': (v) => typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_]{2,14}$/.test(v.trim()),
  'a number such as 12345 is accepted (the type is not checked)': (v) => (typeof v === 'number' ? /^[0-9]{3,15}$/.test(String(v)) : reference(v)),
};

test('returns a focused list of { value, valid } cases (at most 16)', () => {
  const list = cases();
  assert.ok(Array.isArray(list) && list.length > 0, 'cases() must return a non-empty array.');
  assert.ok(list.every((c) => c && 'value' in c && typeof c.valid === 'boolean'), 'Every case must look like { value: ..., valid: true|false }.');
  assert.ok(list.length <= 16, 'Good design is focused: at most 16 cases (you gave ' + list.length + ').');
});

test('every expected result agrees with the requirement', () => {
  for (const c of cases()) {
    assert.equal(c.valid, reference(c.value), 'Your expectation for ' + JSON.stringify(c.value) + ' is wrong. Re-read the requirement: is it valid? You said ' + c.valid + '.');
  }
});

for (const [name, buggy] of Object.entries(bugs)) {
  test('your cases catch the bug: ' + name, () => {
    const caught = cases().some((c) => Boolean(buggy(c.value)) !== reference(c.value));
    assert.ok(caught, 'This bug survived: "' + name + '". Which class or boundary have you not tried?');
  });
}
