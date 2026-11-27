import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceText, dateText, locale, currency } from './format.js';

test('the locale is German', () => {
  assert.equal(locale, 'de-DE', `The locale is "${locale}". For Germany use 'de-DE'.`);
});

test('the currency is the euro', () => {
  assert.equal(currency, 'EUR', `The currency is "${currency}". Germany pays in euro: 'EUR'.`);
});

test('a price reads like 1.234,50 €', () => {
  const text = priceText(1234.5);
  assert.match(text, /^1\.234,50\s€$/, `You got "${text}". A German price uses a dot for thousands, a comma for cents and the euro sign at the end.`);
});

test('a date reads like 5. März 2026', () => {
  const text = dateText(new Date('2026-03-05T00:00:00Z'));
  assert.equal(text, '5. März 2026', `You got "${text}". A German long date puts the day first, then the month name in German.`);
});
