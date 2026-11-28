import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './answers.js';

test('two rows are red (status 400 or more)', () => {
  assert.equal(answers.redRowCount, 2, `You wrote ${answers.redRowCount}. Count the rows whose Status is 400 or more: the 401 and the 404. A 301 redirect is not an error.`);
});
test('the slowest request has the biggest Time', () => {
  assert.equal(answers.slowestRequest, 'api/products?q=mug', `You wrote "${answers.slowestRequest}". Compare the Time column. 310 ms is the biggest number. Copy the Name of that row.`);
});
test('the 301 row sends the browser to shop.html', () => {
  assert.equal(answers.redirectsTo, 'shop.html', `You wrote "${answers.redirectsTo}". Read the Location header of the old-shop.html row.`);
});
test('the token is in Local storage', () => {
  assert.equal(answers.tokenIsStoredIn, 'Local storage', `You wrote "${answers.tokenIsStoredIn}". The cookie list has theme and session_id. The token is listed under Local storage.`);
});
test('only the theme cookie can be read by page JavaScript', () => {
  assert.equal(answers.cookieJavaScriptCanRead, 'theme', `You wrote "${answers.cookieJavaScriptCanRead}". A cookie with HttpOnly "yes" is hidden from page JavaScript. Choose the cookie with HttpOnly "no".`);
});
test('the wrong password message is copied from the 401 response', () => {
  assert.equal(answers.wrongPasswordMessage, 'Wrong email or password', `You wrote "${answers.wrongPasswordMessage}". Copy the text after "error" in the 401 row of api/login, without the quote marks.`);
});
