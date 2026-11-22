// Provided helper: answers later with a price.
function getPrice(id, callback) {
  const prices = { 1: 10, 2: 20, 3: 30 };
  setTimeout(() => callback(prices[id]), 5 * (4 - id));
}

// Debug mission: done(total) is called with 0.
export function fetchTotal(ids, done) {
  let total = 0;
  for (const id of ids) {
    getPrice(id, (price) => {
      total += price;
    });
  }
  done(total);
}
