export const events = [];

const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
function getPrice(id) {
  events.push('start ' + id);
  return wait(10 * (4 - id), id * 10).then((price) => {
    events.push('end ' + id);
    return price;
  });
}

export async function loadPrices(ids) {
  return Promise.all(ids.map((id) => getPrice(id)));
}

export async function loadPricesSequentially(ids) {
  const prices = [];
  for (const id of ids) {
    prices.push(await getPrice(id));
  }
  return prices;
}
