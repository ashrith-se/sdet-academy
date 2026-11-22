const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const getUser = (id) =>
  id === 1 || id === 2 ? wait(3, { id, name: id === 1 ? 'Ada' : 'Bo' }) : wait(3).then(() => { throw new Error('no user ' + id); });
const getOrders = (userId) => wait(3, userId === 1 ? ['book', 'pen'] : ['lamp']);

export async function userSummary(id) {
  const user = await getUser(id);
  const orders = await getOrders(user.id);
  return `${user.name} has ${orders.length} orders`;
}

export async function safeSummary(id) {
  try {
    return await userSummary(id);
  } catch {
    return 'unknown user';
  }
}
