const save = () => new Promise((resolve) => setTimeout(resolve, 5));

export function createAccount() {
  let balance = 0;
  return {
    async deposit(amount) {
      await save();
      balance = balance + amount;
    },
    getBalance() {
      return balance;
    },
  };
}
