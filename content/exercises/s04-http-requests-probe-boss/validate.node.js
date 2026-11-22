import { test } from 'node:test';
import assert from 'node:assert/strict';
import { probe } from './probe.js';

await fetch(`${process.env.PRACTICE_URL}/__reset`, { method: 'POST' });
const result = await probe();

const expected = {
  health: [200, 'GET /health should answer 200 OK.'],
  products: [200, 'Listing products is a successful GET: 200.'],
  oneProduct: [200, 'Product 3 exists: 200.'],
  missingProduct: [404, 'Product 9999 does not exist: 404 Not Found.'],
  noSuchRoute: [404, 'An unknown route gives 404.'],
  meWithoutToken: [401, 'No token means the server does not know who you are: 401.'],
  loginWrong: [401, 'A wrong password: 401. If you get 200, the app (or your request) is wrong!'],
  loginRight: [200, 'Correct credentials: 200 with a token.'],
  addBadQuantity: [400, 'Quantity 0 is invalid input: 400 Bad Request.'],
  addGood: [201, 'Adding to the cart creates something: 201 Created.'],
};
for (const [key, [code, why]] of Object.entries(expected)) {
  test(`${key} reports ${code}`, () => {
    assert.equal(result[key], code, `${key}: expected ${code}, got ${result[key]}. ${why}`);
  });
}
