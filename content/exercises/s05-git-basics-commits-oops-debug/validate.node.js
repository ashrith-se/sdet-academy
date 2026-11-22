import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commands } from './oops.js';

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
  if (cur || has) out.push(cur);
  return out;
}

function play() {
  const files = { 'app.js': { w: 'modified', s: false }, 'app.test.js': { w: 'untracked', s: false }, 'todo-draft.md': { w: 'untracked', s: false } };
  const commits = [];
  for (const raw of commands) {
    const [g, sub, ...args] = tokenize(raw);
    assert.equal(g, 'git', `"${raw}" must start with git.`);
    if (['status', 'diff', 'log'].includes(sub)) continue;
    if (sub === 'add') {
      const targets = args.filter((a) => !a.startsWith('-'));
      for (const p of targets.includes('.') || args.includes('-A') ? Object.keys(files) : targets) {
        assert.ok(files[p], `fatal: pathspec '${p}' did not match any files`);
        files[p].s = true;
      }
    } else if (sub === 'commit') {
      const i = args.indexOf('-m');
      assert.ok(i !== -1 && args[i + 1] !== undefined, 'Use git commit -m "message".');
      assert.ok(args[i + 1].trim() !== '', 'Aborting commit due to empty commit message: write what changed.');
      const staged = Object.keys(files).filter((p) => files[p].s).sort();
      assert.ok(staged.length > 0, 'nothing added to commit');
      commits.push(staged);
      for (const p of staged) files[p] = { w: 'clean', s: false };
    } else assert.fail(`unsupported command: ${raw}`);
  }
  return { files, commits };
}

test('exactly one commit is made', () => {
  assert.equal(play().commits.length, 1, 'Make one commit with a non-empty message.');
});
test('the commit contains the fix and its test only', () => {
  assert.deepEqual(play().commits[0], ['app.js', 'app.test.js'], 'The commit must contain app.js and app.test.js and NOT todo-draft.md. Name files instead of using "git add .".');
});
test('the private draft stays untracked', () => {
  assert.equal(play().files['todo-draft.md'].w, 'untracked', 'todo-draft.md must still be untracked after the commit.');
});
