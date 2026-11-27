// format.js - build the text a German visitor should see.
// Intl.NumberFormat and Intl.DateTimeFormat write numbers and dates the way one language writes them.

// 👉 YOUR TURN: this is set for the United States. Change it for Germany:
// locale 'de-DE' and currency 'EUR'.
export const locale = 'en-US';
export const currency = 'USD';

export function priceText(amount) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

export function dateText(date) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
