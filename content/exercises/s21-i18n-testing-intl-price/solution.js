// format.js - build the text a German visitor should see.
// Intl.NumberFormat and Intl.DateTimeFormat write numbers and dates the way one language writes them.

// Set for Germany:
// locale 'de-DE' and currency 'EUR'.
export const locale = 'de-DE';
export const currency = 'EUR';

export function priceText(amount) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

export function dateText(date) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
