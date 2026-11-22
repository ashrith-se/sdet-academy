import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './decisions.js';

const rubric = {
  c1: ['automate-unit', 'A rule with 8 combinations is pure logic: many cheap, precise unit tests are far better than 8 browser runs.'],
  c2: ['automate-api', 'It repeats on every build and needs the running app but not a browser: an API check is fast and stable.'],
  c3: ['automate-e2e', 'The money path is critical and crosses every layer, so a few automated browser journeys protect the release.'],
  c4: ['manual-exploratory', 'Confusion is a human judgement about something new: explore it with people first, automate only what becomes stable.'],
  c5: ['skip', 'A one-off check is cheaper to do by hand once than to script, maintain and delete.'],
  c6: ['automate-api', 'Ten search terms against the running app need data but no browser: an API check with a table of terms.'],
};
for (const [id, [want, why]] of Object.entries(rubric)) {
  test('candidate ' + id + ' should be: ' + want, () => {
    assert.equal(answers[id], want, 'Candidate ' + id + ' should be "' + want + '". ' + why);
  });
}
