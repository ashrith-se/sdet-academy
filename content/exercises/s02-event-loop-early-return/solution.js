function getPrice(id, callback) {
  const prices = { 1: 10, 2: 20, 3: 30 };
  setTimeout(() => callback(prices[id]), 5 * (4 - id));
}

export function fetchTotal(ids, done) {
  let total = 0;
  let remaining = ids.length;
  if (remaining === 0) {
    done(0);
    return;
  }
  for (const id of ids) {
    getPrice(id, (price) => {
      total += price;
      remaining--;
      if (remaining === 0) done(total);
    });
  }
}
