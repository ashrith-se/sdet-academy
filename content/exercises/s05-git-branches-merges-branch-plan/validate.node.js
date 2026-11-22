import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as plan from './plan.js';

function tokenize(cmd) {
  const out = [];
  let cur = '';
  let quoted = false;
  let has = false;
  for (const ch of cmd) {
    if (ch === '"') { quoted = !quoted; has = true; continue; }
    if (/\s/.test(ch) && !quoted) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
    cur += ch;
  }
  assert.ok(!quoted, `Unclosed quote in: ${cmd}`);
  if (cur || has) out.push(cur);
  return out;
}
const isPrefix = (a, b) => a.length <= b.length && a.every((x, i) => b[i] === x);

function run(initial, commands) {
  assert.ok(Array.isArray(commands), 'Each scenario must be an array of command strings.');
  const st = structuredClone(initial);
  let n = 100;
  const commitFiles = {};
  for (const raw of commands) {
    assert.equal(typeof raw, 'string', 'Every command must be a string.');
    const [g, sub, ...args] = tokenize(raw);
    assert.equal(g, 'git', `"${raw}" must start with git.`);
    if (['status', 'diff', 'log'].includes(sub)) continue;
    if (sub === 'branch' && args.length === 0) continue;
    if (sub === 'switch') {
      if (args[0] === '-c') {
        assert.ok(args[1] && !st.branches[args[1]], `fatal: cannot create branch '${args[1]}' (it exists or has no name).`);
        st.branches[args[1]] = [...st.branches[st.head]];
        st.head = args[1];
      } else {
        assert.ok(st.branches[args[0]], `fatal: invalid reference: ${args[0]} (in "${raw}")`);
        st.head = args[0];
      }
    } else if (sub === 'add') {
      for (const p of args) {
        assert.ok(st.pending[p], `fatal: pathspec '${p}' did not match any files (in "${raw}")`);
        st.pending[p].staged = true;
      }
    } else if (sub === 'commit') {
      const i = args.indexOf('-m');
      assert.ok(i !== -1 && args[i + 1] && args[i + 1].trim(), `"${raw}": use git commit -m "message" with a non-empty message.`);
      const staged = Object.keys(st.pending).filter((p) => st.pending[p].staged).sort();
      assert.ok(staged.length, `"${raw}": nothing added to commit.`);
      const id = `c${n++}`;
      commitFiles[id] = staged;
      st.branches[st.head].push(id);
      for (const p of staged) delete st.pending[p];
    } else if (sub === 'merge') {
      const name = args[0];
      assert.ok(st.branches[name], `merge: ${name} - not something we can merge`);
      assert.ok(name !== st.head, 'Cannot merge a branch into itself.');
      const h = st.branches[st.head];
      const b = st.branches[name];
      if (isPrefix(b, h)) continue;
      if (isPrefix(h, b)) st.branches[st.head] = [...b];
      else st.branches[st.head] = [...h, ...b.filter((x) => !h.includes(x)), `m${n++}`];
    } else if (sub === 'branch' && args[0] === '-d') {
      const name = args[1];
      assert.ok(st.branches[name], `error: branch '${name}' not found.`);
      assert.ok(name !== st.head, `error: cannot delete branch '${name}' while you are on it. Switch away first.`);
      assert.ok(st.branches[name].every((id) => st.branches[st.head].includes(id)), `error: the branch '${name}' is not fully merged. Merge it first.`);
      delete st.branches[name];
    } else {
      assert.fail(`This practice repository does not support: ${raw}`);
    }
  }
  return { st, commitFiles };
}

test('scenario 1: commit on a new feature branch, main untouched', () => {
  const { st, commitFiles } = run({ head: 'main', branches: { main: ['c1'] }, pending: { 'search.js': { staged: false } } }, plan.scenario1);
  assert.ok(st.branches['feature/search'], 'The branch feature/search must exist: git switch -c feature/search.');
  assert.deepEqual(st.branches.main, ['c1'], 'main must not get the new commit. Create the branch BEFORE you commit.');
  const last = st.branches['feature/search'].at(-1);
  assert.deepEqual(commitFiles[last], ['search.js'], 'The new commit on feature/search must contain search.js.');
  assert.equal(st.head, 'feature/search', 'You should end on feature/search.');
});
test('scenario 2: merge the feature into main and delete it', () => {
  const { st } = run({ head: 'feature/search', branches: { main: ['c1'], 'feature/search': ['c1', 'c2'] }, pending: {} }, plan.scenario2);
  assert.equal(st.head, 'main', 'You merge INTO the branch you are on: switch to main first.');
  assert.deepEqual(st.branches.main, ['c1', 'c2'], 'main must now contain the feature commit c2.');
  assert.equal(st.branches['feature/search'], undefined, 'Delete the merged branch with git branch -d feature/search.');
});
test('scenario 3: merge main into the feature branch, not the other way round', () => {
  const { st } = run({ head: 'feature/cart', branches: { main: ['c1', 'c2'], 'feature/cart': ['c1', 'c3'] }, pending: {} }, plan.scenario3);
  assert.deepEqual(st.branches.main, ['c1', 'c2'], 'main must stay exactly as it was.');
  assert.ok(st.branches['feature/cart'].includes('c2') && st.branches['feature/cart'].includes('c3'), 'feature/cart must now contain both c2 (from main) and your own c3. You are on feature/cart: merge main into it.');
  assert.equal(st.head, 'feature/cart', 'You stay on feature/cart.');
});
