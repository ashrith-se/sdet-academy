import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './notes.js';

// The hidden test reads the same live page and works out the true answers itself.
let html = '';
before(async () => {
  const response = await fetch(new URL('/login.html', process.env.PRACTICE_URL));
  assert.equal(response.status, 200, 'The practice page /login.html must load.');
  html = await response.text();
});

test('pageTitle is the text inside <title>', () => {
  const truth = /<title>([^<]*)<\/title>/.exec(html)[1];
  assert.equal(answers.pageTitle, truth, `You wrote "${answers.pageTitle}". Find <title> in the printed HTML and copy the text between the tags exactly.`);
});
test('headingText is the text inside <h1>', () => {
  const truth = /<h1[^>]*>([^<]*)<\/h1>/.exec(html)[1];
  assert.equal(answers.headingText, truth, `You wrote "${answers.headingText}". Copy the text between <h1> and </h1>.`);
});
test('inputCount is the number of <input> tags', () => {
  const truth = (html.match(/<input\b/g) ?? []).length;
  assert.strictEqual(answers.inputCount, truth, `You wrote ${answers.inputCount}. Count the <input ...> tags in the printed HTML. A <button> is not an <input>.`);
});
test('emailLabelFor is the for value of the Email label', () => {
  const truth = /<label for="([^"]+)">Email<\/label>/.exec(html)[1];
  assert.equal(answers.emailLabelFor, truth, `You wrote "${answers.emailLabelFor}". Find <label for="..."> with the text Email. Copy the value in the quotes.`);
});
test('buttonText is the text inside <button>', () => {
  const truth = /<button[^>]*>([^<]*)<\/button>/.exec(html)[1];
  assert.equal(answers.buttonText, truth, `You wrote "${answers.buttonText}". Copy the text between <button ...> and </button> exactly. Check the capital letters.`);
});
test('formId is the id of the <form>', () => {
  const truth = /<form[^>]*\bid="([^"]+)"/.exec(html)[1];
  assert.equal(answers.formId, truth, `You wrote "${answers.formId}". Copy the id="..." value from the <form> tag.`);
});
