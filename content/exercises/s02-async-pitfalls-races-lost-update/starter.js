// Provided: a slow "disk" (do not change).
const save = () => new Promise((resolve) => setTimeout(resolve, 5));

// Debug mission: concurrent deposits lose money.
export function createAccount() {
  let balance = 0;
  return {
    async deposit(amount) {
      const current = balance;
      await save();
      balance = current + amount;
    },
    getBalance() {
      return balance;
    },
  };
}
