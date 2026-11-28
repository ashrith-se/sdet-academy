import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './crm-rules.js';

const base = process.env.PRACTICE_URL;
const truth = {
  pageTwoFirstId: 6,
  activeInGb: 2,
  badSort: 400,
  viewerEdit: 403,
  salesEdit: 200,
  phoneAfterEdit: '',
  missingEdit: 404,
  salesDelete: 403,
  deleteWithoutConfirm: 400,
  customerStillThere: 200,
  sameEmailOtherCase: 409,
  longName: 422,
};
const must = ['pageTwoFirstId', 'activeInGb', 'badSort', 'viewerEdit', 'salesEdit', 'phoneAfterEdit', 'missingEdit', 'salesDelete', 'deleteWithoutConfirm', 'customerStillThere', 'sameEmailOtherCase'];
const why = {
  pageTwoFirstId: 'With 5 customers per page, page 1 holds ids 1 to 5. Page 2 starts at id 6.',
  activeInGb: 'A customer must match BOTH filters: active and GB. The seed has 2 such customers.',
  badSort: 'A sort column that does not exist is bad query text: 400.',
  viewerEdit: 'A viewer may only read. Wrong role is 403.',
  salesEdit: 'A sales person may edit. A good edit answers 200.',
  phoneAfterEdit: 'PUT replaces the whole customer. The edit sent no phone, so the phone is now empty text.',
  missingEdit: 'Customer 999 does not exist: 404.',
  salesDelete: 'Only a manager deletes. Wrong role is 403, even with confirm=true.',
  deleteWithoutConfirm: 'A delete needs confirm=true. Without it the answer is 400.',
  customerStillThere: 'The refused deletes must not remove customer 2.',
  sameEmailOtherCase: 'Emails are unique without letter case. A second use is 409.',
  longName: 'A name with 81 letters is too long: 422.',
};

test('your expected answers describe a healthy CRM', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the CRM answers the way a healthy CRM should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the CRM answered ${JSON.stringify(actual[k])} but a healthy CRM answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
