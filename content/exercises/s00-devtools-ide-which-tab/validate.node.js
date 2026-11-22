import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './tabs.js';

test('requests and status numbers live in the Network tab', () => {
  assert.equal(m.tabFor.seeRequestsAndStatus, 'Network', `You wrote "${m.tabFor.seeRequestsAndStatus}". The Network tab lists every request the page makes, with its status number.`);
});
test('the other jobs stay matched', () => {
  assert.equal(m.tabFor.seeThePageStructure, 'Elements', 'Elements shows the page structure.');
  assert.equal(m.tabFor.readMessagesAndTypeCode, 'Console', 'Console shows messages.');
  assert.equal(m.tabFor.seeCookiesAndStorage, 'Application', 'Application shows cookies and storage.');
});
