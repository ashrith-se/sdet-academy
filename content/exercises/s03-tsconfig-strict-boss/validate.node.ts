import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditTsconfig } from './audit.ts';
test('a perfect config has no findings', () => {
  const good = JSON.stringify({ compilerOptions: { strict: true, skipLibCheck: true, noUncheckedIndexedAccess: true }, include: ['src'] });
  assert.deepEqual(auditTsconfig(good), [], 'A config satisfying all four rules should return [].');
});
test('bad text and bad shapes are reported', () => {
  assert.deepEqual(auditTsconfig('{ // comment\n}'), ['invalid JSON'], 'Comments make it invalid JSON for JSON.parse.');
  assert.deepEqual(auditTsconfig('42'), ['missing compilerOptions'], 'A number is not an object.');
  assert.deepEqual(auditTsconfig('null'), ['missing compilerOptions'], 'null is not an object.');
  assert.deepEqual(auditTsconfig('{}'), ['missing compilerOptions'], 'No compilerOptions.');
  assert.deepEqual(auditTsconfig('{"compilerOptions": []}'), ['missing compilerOptions'], 'An array is not a compilerOptions object.');
});
test('each rule reports in order', () => {
  assert.deepEqual(auditTsconfig('{"compilerOptions": {}}'), ['strict should be true', 'skipLibCheck is recommended', 'include should list folders', 'consider noUncheckedIndexedAccess'], 'An empty compilerOptions fails all four rules, in order.');
  assert.deepEqual(auditTsconfig('{"compilerOptions": {"strict": true, "skipLibCheck": true, "noUncheckedIndexedAccess": true}, "include": []}'), ['include should list folders'], 'An empty include list fails rule 3.');
  assert.deepEqual(auditTsconfig('{"compilerOptions": {"strict": "true", "skipLibCheck": true, "noUncheckedIndexedAccess": true}, "include": [1]}'), ['strict should be true', 'include should list folders'], 'The text "true" is not the boolean true, and include must hold strings.');
});
