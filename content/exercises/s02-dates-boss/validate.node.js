import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStrictDate, formatDate } from './strict-date.js';

test('valid dates become UTC-midnight Date objects', () => {
  const d = parseStrictDate('2024-05-17');
  assert.ok(d instanceof Date, 'A valid date text should give a Date.');
  assert.equal(d.toISOString(), '2024-05-17T00:00:00.000Z', 'It should be midnight UTC of that day.');
});
test('leap years', () => {
  assert.notEqual(parseStrictDate('2024-02-29'), null, '2024 is a leap year: 29 February exists.');
  assert.equal(parseStrictDate('2023-02-29'), null, '2023 is not a leap year: 29 February does not exist.');
  assert.equal(parseStrictDate('1900-02-29'), null, '1900 is NOT a leap year (divisible by 100 but not by 400).');
  assert.notEqual(parseStrictDate('2000-02-29'), null, '2000 IS a leap year.');
});
test('impossible days and months are rejected, not rolled over', () => {
  for (const bad of ['2024-02-30', '2024-04-31', '2024-13-01', '2024-00-10', '2024-05-00', '2024-05-32']) {
    assert.equal(parseStrictDate(bad), null, `"${bad}" does not exist. JavaScript would roll it over to another date: read the parts back and compare.`);
  }
});
test('wrong formats and types are rejected', () => {
  for (const bad of ['2024-5-17', '17-05-2024', '2024/05/17', '2024-05-17T00:00:00Z', ' 2024-05-17', '', 'tomorrow', null, undefined, 20240517]) {
    assert.equal(parseStrictDate(bad), null, `${JSON.stringify(bad)} is not strictly YYYY-MM-DD and must give null.`);
  }
});
test('formatDate pads and uses UTC', () => {
  assert.equal(formatDate(new Date('2024-01-05T23:59:59Z')), '2024-01-05', 'Month and day must be two digits and UTC based.');
  assert.equal(formatDate(new Date('2024-12-31T00:00:00Z')), '2024-12-31', 'December 31st.');
});
test('formatDate rejects invalid input', () => {
  assert.equal(formatDate(new Date('nope')), null, 'An Invalid Date should give null.');
  assert.equal(formatDate('2024-05-17'), null, 'A string is not a Date: null.');
  assert.equal(formatDate(null), null, 'null is not a Date: null.');
});
test('parse then format round-trips', () => {
  for (const text of ['2024-02-29', '1999-12-31', '2030-01-01']) {
    assert.equal(formatDate(parseStrictDate(text)), text, `Round trip should give back ${text}.`);
  }
});
