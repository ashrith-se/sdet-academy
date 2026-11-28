import assert from 'node:assert/strict';

// Round task 3 (boss): a review round. Three helpers, three problems. All data is made up.
// The team says: "These helpers are green, but we do not trust them." Find the problem in each one and fix it.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Checks every 50 ms until check() is true. Throws 'Gave up waiting' when timeoutMs has passed.
async function waitUntil(check, timeoutMs = 3000) {
  const end = Date.now() + timeoutMs;
  while (!check()) {
    if (Date.now() > end) throw new Error('Gave up waiting');
    await sleep(50);
  }
}

// Helper 1. A cart has items like { price: 1250, qty: 2 } (prices in cents) and a function total().
// It must fail when cart.total() is wrong.
export function checkCartTotal(cart) {
  // 👉 YOUR TURN 1: this check passes for ANY total above zero. Compare the total with the sum of price x qty.
  assert.ok(cart.total() > 0, 'The total should be above zero.');
}

// Helper 2. A job becomes ready after some time. It has the property `ready`.
// It must finish soon after the job is ready, and it must fail when the job is never ready.
export async function waitForReady(job, timeoutMs = 3000) {
  // 👉 YOUR TURN 2: a fixed sleep is too slow for a quick job and too short for a slow job. Wait until job.ready is true.
  await sleep(300);
  assert.equal(job.ready, true, 'The job should be ready.');
}

// Helper 3. api.listProducts() is an async function. It gives the products, for example [{ name: 'Mug' }].
// namesOf must return the list of names.
export async function namesOf(api) {
  // 👉 YOUR TURN 3: one word is missing on the next line.
  const products = api.listProducts();
  return products.map((p) => p.name);
}
