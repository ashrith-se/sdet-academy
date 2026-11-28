import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './levels.js';

// The truth lives here too, so changing the starter text cannot make a wrong answer pass.
const truth = {
  'balance-math': ['unit', 'It is a calculation inside one function. No network and no page is needed, so a unit test finds it fastest.'],
  'max-two-cards': ['api', 'It is a rule of the server. An api test sends three requests and reads the status. No browser is needed.'],
  'banner-text': ['e2e', 'The words appear on the page. Only a test that opens the real page can read them.'],
  'expired-code': ['api', 'It is a status and a code in the answer of the server. An api test reads both.'],
  'dollars-to-cents': ['unit', 'It is a small function that turns text into a number. A unit test is enough.'],
};

test('every check has one of the three levels', () => {
  for (const id of Object.keys(truth)) {
    assert.ok(['unit', 'api', 'e2e'].includes(answer[id]), 'The check "' + id + '" has "' + answer[id] + '". Use exactly unit, api or e2e.');
  }
});

for (const [id, [level, why]] of Object.entries(truth)) {
  test('the check ' + id + ' is placed at the right level', () => {
    assert.equal(answer[id], level, 'You chose "' + answer[id] + '" for ' + id + '. The best level is "' + level + '". ' + why);
  });
}
