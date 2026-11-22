export const events = [];

// Provided fake lookup (do not change): slower for bigger ids.
const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
function getPrice(id) {
  events.push('start ' + id);
  return wait(10 * (4 - id), id * 10).then((price) => {
    events.push('end ' + id);
    return price;
  });
}

// Mission: parallel and sequential versions.
export async function loadPrices(ids) {
  // TODO: parallel with Promise.all
  return [];
}

export async function loadPricesSequentially(ids) {
  // TODO: one after another
  return [];
}
