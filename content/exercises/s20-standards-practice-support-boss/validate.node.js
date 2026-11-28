import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './ownership.js';
// The facts live in this hidden file too.
const folders = ['tests/checkout', 'tests/login', 'tests/search', 'tests/orders', 'tests/payments'];
const team = [
  { name: 'ana', canSupport: true, leaveWeeks: [3] },
  { name: 'bo', canSupport: true, leaveWeeks: [] },
  { name: 'cy', canSupport: false, leaveWeeks: [] },
  { name: 'di', canSupport: true, leaveWeeks: [1, 2] },
];
const names = team.map((t) => t.name);
test('every folder has an owner and a different backup from the team', () => {
  for (const f of folders) {
    const o = answer.owners[f];
    assert.ok(o, 'The folder ' + f + ' has no owner. Every folder needs one.');
    assert.ok(names.includes(o.owner), f + ': the owner "' + o.owner + '" is not in the team. Use ana, bo, cy or di.');
    assert.ok(names.includes(o.backup), f + ': the backup "' + o.backup + '" is not in the team.');
    assert.notEqual(o.owner, o.backup, f + ': the backup must be a different person from the owner.');
  }
  assert.equal(Object.keys(answer.owners).length, folders.length, 'owners must list exactly the five folders and nothing else.');
});
test('nobody owns more than two folders', () => {
  const count = {};
  for (const f of folders)
    count[answer.owners[f].owner] = (count[answer.owners[f].owner] ?? 0) + 1;
  for (const [name, n] of Object.entries(count))
    assert.ok(n <= 2, name + ' owns ' + n + ' folders. Share the work: two folders at most.');
});
test('the rota covers weeks 1 to 4 once each', () => {
  assert.ok(Array.isArray(answer.supportRota) && answer.supportRota.length === 4, 'supportRota needs exactly four items.');
  const weeks = answer.supportRota.map((r) => r.week).sort();
  assert.deepEqual(weeks, [1, 2, 3, 4], 'The rota needs one item for each of the weeks 1, 2, 3 and 4.');
});
test('each rota person can give support, is not on leave, and does not repeat a week', () => {
  const sorted = [...answer.supportRota].sort((a, b) => a.week - b.week);
  sorted.forEach((r, i) => {
    const p = team.find((t) => t.name === r.person);
    assert.ok(p, 'Week ' + r.week + ': "' + r.person + '" is not in the team.');
    assert.ok(p.canSupport, 'Week ' + r.week + ': ' + p.name + ' cannot give support yet. Choose someone who can.');
    assert.ok(!p.leaveWeeks.includes(r.week), 'Week ' + r.week + ': ' + p.name + ' is on leave. Choose someone who is at work.');
    if (i > 0)
      assert.notEqual(r.person, sorted[i - 1].person, 'Week ' + r.week + ': ' + r.person + ' also has the week before. Share the rota.');
  });
});
test('the channel and the reply time are clear', () => {
  assert.match(String(answer.supportChannel), /^#[a-z0-9-]{3,}$/, 'supportChannel must start with # and use letters, digits or dashes, for example "#test-help".');
  assert.ok(Number.isInteger(answer.replyHours) && answer.replyHours >= 1 && answer.replyHours <= 24, 'replyHours must be a whole number from 1 to 24. A promise nobody can keep is not a promise.');
});
