import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './smells.ts';

const expected = {
  s1: ['hard-coded-wait', 'A fixed pause of 5000 ms is a guess. It is slow when the page is ready and too short when it is not.'],
  s2: ['secret-in-code', 'A key typed in a committed file is a secret in code. Keys belong in environment variables.'],
  s3: ['duplicated-locator', 'The same locator in 14 files means 14 edits when the page changes. Keep it in one page object.'],
  s4: ['giant-page-class', 'A class with 90 methods for many pages is a giant page class. Split it into one class per page.'],
  s5: ['unclear-name', 'Names like "test 1" and "doStuff" do not say what the code checks.'],
};

test('every snippet has the right name', () => {
  for (const [key, [name, why]] of Object.entries(expected)) {
    assert.equal(answers[key], name, `${key} should be "${name}". ${why}`);
  }
});
