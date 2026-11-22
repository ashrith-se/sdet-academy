import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onDelete, onSubmit } from './handlers.js';

function fakeEvent() {
  return { stopped: false, prevented: false, stopPropagation() { this.stopped = true; }, preventDefault() { this.prevented = true; } };
}
function fakeApi(valid) {
  return { removed: 0, sent: 0, removeRow() { this.removed++; }, isFormValid() { return valid; }, submitToServer() { this.sent++; } };
}

test('delete removes the row exactly once', () => {
  const api = fakeApi(true);
  onDelete(fakeEvent(), api);
  assert.equal(api.removed, 1, 'onDelete must call api.removeRow() exactly once.');
});
test('delete stops the click from bubbling up to the row', () => {
  const ev = fakeEvent();
  onDelete(ev, fakeApi(true));
  assert.equal(ev.stopped, true, 'The row listens for clicks too. Call event.stopPropagation() so the click does not reach it.');
});
test('an invalid form is not sent and the browser default is cancelled', () => {
  const ev = fakeEvent();
  const api = fakeApi(false);
  onSubmit(ev, api);
  assert.equal(api.sent, 0, 'Invalid form: do not call submitToServer().');
  assert.equal(ev.prevented, true, 'Call event.preventDefault() so the browser does not reload the page and wipe what the user typed.');
});
test('a valid form is sent through the API and the reload is still cancelled', () => {
  const ev = fakeEvent();
  const api = fakeApi(true);
  onSubmit(ev, api);
  assert.equal(api.sent, 1, 'Valid form: call api.submitToServer() once.');
  assert.equal(ev.prevented, true, 'We send the data ourselves, so cancel the default navigation with preventDefault().');
});
