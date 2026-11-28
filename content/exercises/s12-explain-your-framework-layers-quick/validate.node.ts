import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placement } from './layer-map.ts';

const truth: Record<string, [string, string]> = {
  c1: ['tests', 'A check of a result ("expect") is the job of a test.'],
  c2: ['pages', 'Knowing where a button is on one page is the job of a page object.'],
  c3: ['components', 'A menu used on every page is shared, so it is a component.'],
  c4: ['config', 'A base address is a setting, so it is in config.'],
  c5: ['api', 'A request to the server with no browser is the job of the api layer.'],
  c6: ['fixtures', 'A ready tool given to every test is a fixture.'],
};

for (const [id, [layer, why]] of Object.entries(truth)) {
  test('piece ' + id + ' is placed in the ' + layer + ' layer', () => {
    assert.equal(placement[id], layer, 'You wrote "' + placement[id] + '" for ' + id + '. ' + why);
  });
}
