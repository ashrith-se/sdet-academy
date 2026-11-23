import { test } from 'node:test';
import assert from 'node:assert/strict';
import { use } from './artefacts.ts';

test('trace is kept only for failed runs', () => {
  assert.equal(use.trace, 'retain-on-failure', 'trace should be "retain-on-failure": record every run, keep it only when it failed. You wrote "' + use.trace + '".');
});
test('screenshot is taken only on failure', () => {
  assert.equal(use.screenshot, 'only-on-failure', 'screenshot should be "only-on-failure". You wrote "' + use.screenshot + '".');
});
test('video is kept only for failed runs', () => {
  assert.equal(use.video, 'retain-on-failure', 'video should be "retain-on-failure". You wrote "' + use.video + '".');
});
