import { test } from 'node:test';
import assert from 'node:assert/strict';
import { best } from './sturdy.js';

const expected = {
  loginButton: ['B', 'A role and a name describe what the button IS and says. The CSS chains copy the layout, and .btn-primary is a style class.'],
  emailField: ['C', 'The label is what a user reads. Choice A copies the layout, and B depends on position.'],
  mockServerKitRow: ['B', 'The row name uses the product name. A position or a child number changes when the order changes.'],
  salesChart: ['B', 'With no text, label or role, a test id added for tests is the best choice. A chain or an absolute path breaks easily.'],
};
for (const [key, [letter, why]] of Object.entries(expected)) {
  test(key + ' is ' + letter, () => {
    assert.equal(best[key], letter, 'You wrote "' + best[key] + '" for ' + key + '. ' + why);
  });
}
