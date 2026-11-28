import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './crm-roles.js';

const base = process.env.PRACTICE_URL;
const truth = {
  wrongLogin: 401,
  noLogin: 401,
  viewerList: 200,
  viewerCreate: 403,
  salesCreate: 201,
  salesDelete: 403,
  deleteWithoutConfirmCode: 'CONFIRM_REQUIRED',
  deleteWithoutConfirm: 400,
  customerStillThere: 200,
  managerDelete: 204,
  afterDelete: 404,
};
const must = ['wrongLogin', 'noLogin', 'viewerCreate', 'salesDelete', 'deleteWithoutConfirm', 'managerDelete', 'afterDelete'];
const why = {
  wrongLogin: 'A wrong password means the CRM does not know you: 401 Unauthorized.',
  noLogin: 'No login at all is also 401.',
  viewerCreate: 'The viewer is logged in but the role may not create. Wrong role is 403 Forbidden.',
  salesDelete: 'Only a manager may delete. A sales person gets 403, even with confirm=true.',
  deleteWithoutConfirm: 'A delete needs confirm=true. Without it the CRM refuses with 400 and keeps the customer.',
  managerDelete: 'A good delete answers 204 No Content: success with no body.',
  afterDelete: 'The customer is gone, so reading it gives 404 Not Found.',
  viewerList: 'A viewer may read the list: 200.',
  salesCreate: 'A sales person may create: 201 Created.',
  customerStillThere: 'The refused delete must not remove the customer.',
  deleteWithoutConfirmCode: 'The refusal has its own code.',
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
