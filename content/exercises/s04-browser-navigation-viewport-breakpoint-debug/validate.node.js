import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deviceClass } from './viewport.js';

test('599 is the widest mobile', () => assert.equal(deviceClass(599), 'mobile', '599 is still below 600: mobile.'));
test('600 is already a tablet', () => assert.equal(deviceClass(600), 'tablet', 'Exactly 600 is a tablet: "below 600" means < 600, not <= 600.'));
test('1023 is the widest tablet', () => assert.equal(deviceClass(1023), 'tablet', '1023 is below 1024: tablet.'));
test('1024 is already a desktop', () => assert.equal(deviceClass(1024), 'desktop', 'Exactly 1024 is a desktop.'));
test('common sizes', () => {
  assert.equal(deviceClass(375), 'mobile', 'A typical phone is 375 px wide.');
  assert.equal(deviceClass(768), 'tablet', 'A typical tablet is 768 px wide.');
  assert.equal(deviceClass(1920), 'desktop', 'A full-HD screen is 1920 px wide.');
});
test('invalid widths throw RangeError', () => {
  for (const bad of [-1, 0, NaN, Infinity, '800']) {
    assert.throws(() => deviceClass(bad), RangeError, `deviceClass(${String(bad)}) must throw a RangeError instead of guessing.`);
  }
});
