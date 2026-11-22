import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as plan from './plan.js';

function tokenize(cmd) {
  const out = [];
  let cur = '';
  let quoted = false;
  let has = false;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (ch === '\\' && quoted && cmd[i + 1] === '"') { cur += '"'; i++; continue; }
    if (ch === '"') { quoted = !quoted; has = true; continue; }
    if (/\s/.test(ch) && !quoted) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
    cur += ch;
  }
  if (quoted) throw new Error(`Unclosed quote in: ${cmd}`);
  if (cur || has) out.push(cur);
  return out;
}

function runGit(initial, commands) {
  assert.ok(Array.isArray(commands), 'Each scenario must be an array of command strings.');
  const files = structuredClone(initial);
  const commits = [];
  for (const raw of commands) {
    assert.equal(typeof raw, 'string', 'Every command must be a string.');
    const t = tokenize(raw);
    assert.equal(t[0], 'git', `"${raw}" is not a git command: it must start with "git".`);
    const [, sub, ...args] = t;
    if (['status', 'diff', 'log'].includes(sub)) continue;
    if (sub === 'add') {
      const targets = args.filter((a) => !a.startsWith('-'));
      const all = args.includes('-A') || targets.includes('.');
      for (const p of all ? Object.keys(files) : targets) {
        assert.ok(files[p], `fatal: pathspec '${p}' did not match any files (in "${raw}")`);
        if (files[p].worktree !== 'clean') files[p].staged = true;
      }
    } else if (sub === 'restore' && args[0] === '--staged') {
      for (const p of args.slice(1)) {
        assert.ok(files[p], `fatal: pathspec '${p}' did not match any files (in "${raw}")`);
        files[p].staged = false;
      }
    } else if (sub === 'commit') {
      const i = args.indexOf('-m');
      assert.ok(i !== -1 && args[i + 1] !== undefined, `"${raw}": write commits as git commit -m "message" (without -m Git opens an editor).`);
      assert.ok(args[i + 1].trim() !== '', `"${raw}": Aborting commit due to empty commit message.`);
      const staged = Object.keys(files).filter((p) => files[p].staged).sort();
      assert.ok(staged.length > 0, `"${raw}": nothing added to commit. Did you stage (git add) first?`);
      commits.push({ msg: args[i + 1], files: staged });
      for (const p of staged) files[p] = { worktree: 'clean', staged: false };
    } else {
      assert.fail(`This practice repository does not support: ${raw}`);
    }
  }
  return { files, commits };
}

test('scenario 1: one commit with exactly a.txt and b.txt, c.txt left alone', () => {
  const r = runGit({ 'a.txt': { worktree: 'modified', staged: false }, 'b.txt': { worktree: 'untracked', staged: false }, 'c.txt': { worktree: 'modified', staged: false } }, plan.scenario1);
  assert.equal(r.commits.length, 1, 'Make exactly one commit.');
  assert.deepEqual(r.commits[0].files, ['a.txt', 'b.txt'], 'The commit must contain exactly a.txt and b.txt. Stage files by name instead of using "git add ." which would sweep in c.txt.');
  assert.deepEqual(r.files['c.txt'], { worktree: 'modified', staged: false }, 'c.txt must remain modified and unstaged.');
});
test('scenario 2: unstage c.txt before committing', () => {
  const r = runGit({ 'a.txt': { worktree: 'modified', staged: true }, 'b.txt': { worktree: 'untracked', staged: true }, 'c.txt': { worktree: 'modified', staged: true } }, plan.scenario2);
  assert.equal(r.commits.length, 1, 'Make exactly one commit.');
  assert.deepEqual(r.commits[0].files, ['a.txt', 'b.txt'], 'c.txt was staged by "git add ."; take it out with git restore --staged c.txt before you commit.');
  assert.deepEqual(r.files['c.txt'], { worktree: 'modified', staged: false }, 'c.txt must still be modified (your edits are kept) but not staged.');
});
test('scenario 3: two separate commits', () => {
  const r = runGit({ 'a.txt': { worktree: 'modified', staged: false }, 'b.txt': { worktree: 'untracked', staged: false }, 'c.txt': { worktree: 'modified', staged: false } }, plan.scenario3);
  assert.equal(r.commits.length, 2, 'Make two commits.');
  assert.deepEqual(r.commits.map((c) => c.files), [['a.txt'], ['b.txt']], 'First commit only a.txt, second only b.txt.');
  assert.deepEqual(r.files['c.txt'], { worktree: 'modified', staged: false }, 'c.txt must stay untouched.');
});
