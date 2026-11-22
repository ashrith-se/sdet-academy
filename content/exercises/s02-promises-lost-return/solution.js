const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const getUser = (id) => wait(5, { id });
const getOrders = (userId) => wait(5, userId === 1 ? ['book', 'pen'] : []);

export function orderCount(userId) {
  return getUser(userId)
    .then((user) => {
      return getOrders(user.id);
    })
    .then((orders) => orders.length);
}
