import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.js';

function load() {
  let doc;
  try {
    doc = parse(workflow);
  } catch (e) {
    assert.fail('The YAML text could not be read. Check the spaces at the start of each line. YAML uses spaces, never tabs. Reader message: ' + e.message);
  }
  assert.ok(doc && typeof doc === 'object', 'The workflow text should be a YAML document with keys such as name, on and jobs.');
  return doc;
}
const MATRIX_VALUE = /\$\{\{\s*matrix\.shard\s*\}\}/g;
// What each of the matrix jobs would run, after GitHub fills in the matrix value.
function shardFlags(doc) {
  const job = Object.values(doc.jobs ?? {})[0];
  const values = job?.strategy?.matrix?.shard ?? [];
  const runs = (job?.steps ?? []).map((s) => s.run).filter(Boolean);
  return values.map((v) => {
    const cmd = runs.map((r) => r.replace(MATRIX_VALUE, String(v))).find((r) => r.includes('--shard='));
    return cmd?.match(/--shard=(\d+\/\d+)/)?.[1];
  });
}

test('the matrix lists the shard numbers 1, 2, 3 and 4', () => {
  const job = Object.values(load().jobs ?? {})[0];
  assert.deepEqual(job?.strategy?.matrix?.shard, [1, 2, 3, 4], 'Keep "shard: [1, 2, 3, 4]" under strategy.matrix. Shard numbers start at 1, not 0.');
});
test('the four jobs run four different parts', () => {
  const flags = shardFlags(load());
  assert.deepEqual(flags, ['1/4', '2/4', '3/4', '4/4'], 'After GitHub fills in the matrix, the four jobs would run: ' + JSON.stringify(flags) + '. They should run 1/4, 2/4, 3/4 and 4/4. Put the matrix value in the command: --shard=\${{ matrix.shard }}/4');
});
test('one failed shard does not stop the others', () => {
  const job = Object.values(load().jobs ?? {})[0];
  assert.equal(job?.strategy?.['fail-fast'], false, 'Keep "fail-fast: false" so every shard finishes and you see all the failures.');
});
