// Provided fake async helpers (do not change).
const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const getUser = (id) => wait(5, { id });
const getOrders = (userId) => wait(5, userId === 1 ? ['book', 'pen'] : []);

// Debug mission: the second step receives undefined.
export function orderCount(userId) {
  return getUser(userId)
    .then((user) => {
      getOrders(user.id);
    })
    .then((orders) => orders.length);
}
