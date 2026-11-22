import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whereToKeep } from './storage.js';

const cases = [
  [{ sentToServer: true, lifetime: 'forever' }, 'cookie', 'Data the server needs on every request travels in a cookie.'],
  [{ sentToServer: true, lifetime: 'tab' }, 'cookie', 'A cookie can also be a session cookie. If the server needs it automatically, still choose cookie.'],
  [{ sentToServer: false, lifetime: 'forever' }, 'localStorage', 'Only the page reads it and it must survive restarts: localStorage.'],
  [{ sentToServer: false, lifetime: 'tab' }, 'sessionStorage', 'Only the page reads it and it should disappear with the tab: sessionStorage.'],
];
for (const [need, want, why] of cases) {
  test(`${JSON.stringify(need)} goes to ${want}`, () => {
    assert.equal(whereToKeep(need), want, `Expected '${want}'. ${why}`);
  });
}
