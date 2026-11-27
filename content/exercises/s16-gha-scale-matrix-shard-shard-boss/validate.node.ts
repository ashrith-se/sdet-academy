import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.ts';

function load(): any {
  let doc: any;
  try {
    doc = parse(workflow);
  } catch (e) {
    assert.fail('The YAML text could not be read. Check the spaces at the start of each line. YAML uses spaces, never tabs. Reader message: ' + (e as Error).message);
  }
  assert.ok(doc && typeof doc === 'object' && doc.jobs, 'The workflow text should be a YAML document with a "jobs:" section.');
  return doc;
}
const MATRIX_VALUE = /\$\{\{\s*matrix\.shard\s*\}\}/g;
const fill = (text: unknown, v: number): string => String(text ?? '').replace(MATRIX_VALUE, String(v));
const shards = (job: any): number[] => job?.strategy?.matrix?.shard ?? [];

test('the test job has a matrix of 4 shards and does not stop early', () => {
  const job = load().jobs.test;
  assert.ok(job?.strategy?.matrix, 'The "test" job needs "strategy:" with a "matrix:" inside it.');
  assert.deepEqual(shards(job), [1, 2, 3, 4], 'The matrix should hold shard: [1, 2, 3, 4]. Shard numbers start at 1. You have: ' + JSON.stringify(shards(job)));
  assert.equal(job.strategy['fail-fast'], false, 'Add "fail-fast: false" so one failed shard does not cancel the other three.');
});
test('the four jobs run the four parts 1/4, 2/4, 3/4 and 4/4', () => {
  const job = load().jobs.test;
  const flags = shards(job).map((v) => {
    const cmd = (job.steps ?? []).map((s: any) => fill(s.run, v)).find((r: string) => r.includes('playwright test'));
    return cmd?.match(/--shard=(\d+\/\d+)/)?.[1];
  });
  assert.deepEqual(flags, ['1/4', '2/4', '3/4', '4/4'], 'After GitHub fills in the matrix, the four jobs would run the parts ' + JSON.stringify(flags) + '. Use --shard= then the matrix value, then /4 in the playwright test command.');
});
test('each shard writes a blob report', () => {
  const job = load().jobs.test;
  const cmd = (job.steps ?? []).map((s: any) => s.run).find((r: unknown) => String(r ?? '').includes('playwright test'));
  assert.ok(String(cmd).includes('--reporter=blob'), 'Keep --reporter=blob on the test command. A blob report is a raw file that can be merged later.');
});
test('each shard uploads an artifact with its own name', () => {
  const job = load().jobs.test;
  const up = (job.steps ?? []).find((s: any) => String(s.uses ?? '').startsWith('actions/upload-artifact'));
  assert.ok(up, 'Keep the actions/upload-artifact@v4 step in the test job.');
  const names = shards(job).map((v) => fill(up.with?.name, v));
  assert.equal(new Set(names).size, 4, 'The four jobs would upload artifacts named ' + JSON.stringify(names) + '. Version 4 of upload-artifact needs a different name for each job. Add the matrix shard value to the name, like blob-report-1.');
  assert.ok(names.every((n) => n.startsWith('blob-report')), 'Keep the name starting with "blob-report". The merge job downloads names that match "blob-report-*".');
});
test('the merge job waits for all shards and merges the blob reports', () => {
  const doc = load();
  const merge = doc.jobs['merge-reports'];
  const needs: string[] = ([] as string[]).concat(merge?.needs ?? []);
  assert.ok(needs.includes('test'), 'The merge job needs "needs: [test]". Then it starts only after every shard job is done.');
  const runs: string[] = (merge.steps ?? []).map((s: any) => s.run).filter(Boolean);
  assert.ok(runs.some((r) => r.includes('playwright merge-reports')), 'The merge job should run "npx playwright merge-reports" on the downloaded folder.');
});
