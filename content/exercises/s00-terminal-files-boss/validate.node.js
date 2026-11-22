import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './danger.js';

test('every command that deletes is on the list', () => {
  for (const c of ['rm -rf /', 'rm -r project', 'sudo rm -rf *']) assert.ok(m.dangerous.includes(c), `"${c}" deletes things and is missing from your list. Spell it exactly like in the comment.`);
});
test('harmless commands are not on the list', () => {
  for (const c of ['ls', 'pwd', 'cat notes.txt']) assert.ok(!m.dangerous.includes(c), `"${c}" only looks at things, so it does not belong on the danger list.`);
});
