import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commitPlan } from './commitPlan.js';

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
  assert.ok(!quoted, `Unclosed quote in: ${cmd}`);
  if (cur || has) out.push(cur);
  return out;
}
function play(changes, commands) {
  const files = Object.fromEntries(changes.map((c) => [c.path, false]));
  const commits = [];
  for (const raw of commands) {
    const [g, sub, ...args] = tokenize(raw);
    assert.equal(g, 'git', `"${raw}" must start with git.`);
    if (sub === 'add') {
      assert.ok(!args.includes('.') && !args.includes('-A') && !args.includes('--all'), `"${raw}" stages everything. Name each file.`);
      for (const p of args) { assert.ok(p in files, `fatal: pathspec '${p}' did not match any files (from "${raw}"). Paths with spaces need quotes.`); files[p] = true; }
    } else if (sub === 'commit') {
      assert.equal(args[0], '-m', `Use git commit -m "message" (got "${raw}").`);
      const staged = Object.keys(files).filter((p) => files[p]).sort();
      commits.push({ msg: args[1], files: staged });
      for (const p of staged) files[p] = false;
    } else assert.fail(`unsupported command: ${raw}`);
  }
  return commits;
}

const changes = [
  { path: 'a.txt', state: 'modified' }, { path: 'b.txt', state: 'untracked' },
  { path: 'my notes.txt', state: 'untracked' }, { path: 'src/c.js', state: 'modified' },
];

test('only the included files are committed', () => {
  const commits = play(changes, commitPlan(changes, ['a.txt', 'src/c.js'], 'Update a and c'));
  assert.equal(commits.length, 1, 'One commit.');
  assert.deepEqual(commits[0], { msg: 'Update a and c', files: ['a.txt', 'src/c.js'] }, 'Exactly a.txt and src/c.js with the message "Update a and c".');
});
test('paths with spaces are quoted', () => {
  const commits = play(changes, commitPlan(changes, ['my notes.txt'], 'Add notes'));
  assert.deepEqual(commits[0].files, ['my notes.txt'], 'git add "my notes.txt" needs the quotes, otherwise Git sees two paths.');
});
test('quotes inside the message are escaped', () => {
  const commits = play(changes, commitPlan(changes, ['a.txt'], 'Fix "login" bug'));
  assert.equal(commits[0].msg, 'Fix "login" bug', 'Escape inner double quotes with a backslash so the message arrives intact.');
});
test('bad input throws', () => {
  assert.throws(() => commitPlan(changes, [], 'msg'), Error, 'Nothing to commit: include is empty, throw an Error.');
  assert.throws(() => commitPlan(changes, ['a.txt'], '   '), Error, 'A blank message must throw.');
  assert.throws(() => commitPlan(changes, ['a.txt'], ''), Error, 'An empty message must throw.');
  assert.throws(() => commitPlan(changes, ['nope.txt'], 'msg'), Error, 'A path that is not among the changes must throw.');
});
