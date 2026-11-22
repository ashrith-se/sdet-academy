import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRecorder } from './handlers.ts';
test('handlers record log lines in order', () => {
  const { handlers, lines } = createRecorder();
  handlers.onLogin({ user: 'ada' });
  handlers.onError({ message: 'boom' });
  handlers.onLogout({ user: 'ada' });
  assert.deepEqual(lines, ['login:ada', 'error:boom', 'logout:ada'], 'Each handler should push "<event>:<detail>" in call order.');
});
test('each recorder has its own lines', () => {
  const a = createRecorder();
  const b = createRecorder();
  a.handlers.onLogin({ user: 'x' });
  assert.deepEqual(b.lines, [], 'A second recorder must start empty (create lines inside createRecorder).');
});
