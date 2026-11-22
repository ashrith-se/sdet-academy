import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseLevel } from './chooser.js';

const table = [
  [{ needsBrowser: true, userJourney: true }, 'e2e', 'a browser journey'],
  [{ needsBrowser: true, userJourney: true, pureLogic: true }, 'e2e', 'rule 1 fires first, even if other facts are true'],
  [{ pureLogic: true }, 'unit', 'pure logic'],
  [{ pureLogic: true, needsBrowser: true }, 'unit', 'needsBrowser without a userJourney does not trigger rule 1'],
  [{ pureLogic: true, deployedApp: true, realDependency: true }, 'unit', 'rule 2 comes before 3 and 4'],
  [{ deployedApp: true }, 'system', 'a deployed app checked over HTTP'],
  [{ deployedApp: true, realDependency: true }, 'system', 'rule 3 comes before rule 4'],
  [{ realDependency: true }, 'integration', 'a real database or service'],
  [{}, 'component', 'nothing special: the default'],
  [{ userJourney: true }, 'component', 'a user journey without a browser falls through to the default'],
];
for (const [facts, want, why] of table) {
  test(JSON.stringify(facts) + ' -> ' + want, () => {
    const r = chooseLevel(facts);
    assert.equal(r.level, want, 'Expected "' + want + '" (' + why + ') but got "' + r.level + '". Check the ORDER of your rules.');
    assert.ok(typeof r.reason === 'string' && r.reason.trim().length > 5, 'reason must be a non-empty sentence.');
  });
}
test('the input is not modified', () => {
  const f = { pureLogic: true };
  chooseLevel(f);
  assert.deepEqual(f, { pureLogic: true }, 'chooseLevel changed its input.');
});
