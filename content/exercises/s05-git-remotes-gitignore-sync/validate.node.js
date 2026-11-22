import { test } from 'node:test';
import assert from 'node:assert/strict';
import { syncState } from './sync.js';

const cases = [
  [['a', 'b'], ['a', 'b'], 'up-to-date', null, 'Identical histories: nothing to do.'],
  [['a', 'b', 'c'], ['a', 'b'], 'ahead', 'git push', 'You have a commit the remote lacks: push it.'],
  [['a', 'b'], ['a', 'b', 'x'], 'behind', 'git pull', 'The remote has a commit you lack: pull it.'],
  [['a', 'b', 'c'], ['a', 'b', 'x'], 'diverged', 'git pull', 'Both sides have new commits. Pull (merge) first, then push.'],
  [[], [], 'up-to-date', null, 'Two empty histories are identical.'],
  [[], ['a'], 'behind', 'git pull', 'An empty local history is a prefix of any remote history.'],
  [['a'], [], 'ahead', 'git push', 'The remote is empty: you are ahead.'],
  [['a', 'b'], ['x', 'y'], 'diverged', 'git pull', 'Different from the very first commit: diverged.'],
];
for (const [local, remote, state, action, why] of cases) {
  test(`local ${JSON.stringify(local)} vs remote ${JSON.stringify(remote)} is ${state}`, () => {
    assert.deepEqual(syncState(local, remote), { state, action }, `Expected { state: '${state}', action: ${JSON.stringify(action)} }. ${why}`);
  });
}
