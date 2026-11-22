import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDiagnostic, countByCode, mostCommon } from './diagnostics.ts';
const L1 = "a.ts(2,33): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.";
const L2 = "a.ts(3,7): error TS2322: Type 'number' is not assignable to type 'string'.";
const L3 = "<workspace>/my dir (x)/b.ts(10,1): error TS2322: Type 'a' is not assignable to type 'b'.";
test('a diagnostic line is parsed', () => {
  assert.deepEqual(parseDiagnostic(L1), { file: 'a.ts', line: 2, column: 33, code: 'TS2345', message: "Argument of type 'string' is not assignable to parameter of type 'number'." }, 'Split file, line, column, code and message; line and column are numbers.');
});
test('odd file names still parse', () => {
  assert.deepEqual(parseDiagnostic(L3), { file: '<workspace>/my dir (x)/b.ts', line: 10, column: 1, code: 'TS2322', message: "Type 'a' is not assignable to type 'b'." }, 'The file name is everything before the LAST "(line,col)".');
});
test('other lines are ignored', () => {
  for (const other of ['', '  Types of parameters are incompatible.', 'a.ts(1,1): warning TS6133: unused', 'hello']) {
    assert.equal(parseDiagnostic(other), undefined, `"${other}" is not an error diagnostic line.`);
  }
});
test('countByCode counts per code', () => {
  assert.deepEqual(countByCode([L1, '  continuation', L2, L3, 'noise']), { TS2345: 1, TS2322: 2 }, 'TS2345 once, TS2322 twice; ignore lines that do not parse.');
  assert.deepEqual(countByCode([]), {}, 'No lines, no counts.');
});
test('mostCommon picks the most frequent code, first seen wins ties', () => {
  assert.equal(mostCommon([L1, L2, L3]), 'TS2322', 'TS2322 appears twice.');
  assert.equal(mostCommon([L1, L2]), 'TS2345', 'A tie goes to the code seen first.');
  assert.equal(mostCommon(['nothing here']), undefined, 'No diagnostics gives undefined.');
});
