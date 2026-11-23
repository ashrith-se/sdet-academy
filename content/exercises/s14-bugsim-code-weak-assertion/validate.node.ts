import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSearch } from './search.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('the robot is happy when the search works', async () => {
  await assert.doesNotReject(() => checkSearch(BASE), 'The search works on this shop, so the robot should not throw. Does your condition accept a list with one name that contains "mug"?');
});
