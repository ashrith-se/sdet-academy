// Provided fake async helpers (do not change).
const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const getUser = (id) =>
  id === 1 || id === 2 ? wait(3, { id, name: id === 1 ? 'Ada' : 'Bo' }) : wait(3).then(() => { throw new Error('no user ' + id); });
const getOrders = (userId) => wait(3, userId === 1 ? ['book', 'pen'] : ['lamp']);

// Mission: convert to async/await.
export async function userSummary(id) {
  // TODO
}

export async function safeSummary(id) {
  // TODO
}
