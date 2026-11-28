import assert from 'node:assert/strict';

// Round task 2: two sign-up tests that share one store. All data is made up.
// The store refuses an email that is already used. It lives as long as the process lives.
function makeStore() {
  const emails = new Set();
  return {
    register(email) {
      if (emails.has(email)) throw new Error('Email already used: ' + email);
      emails.add(email);
    },
    has: (email) => emails.has(email),
  };
}

// Makes an email that no other call ever makes. Example: reg-1-1a2b@example.test
let counter = 0;
function uniqueEmail(prefix) {
  counter += 1;
  return `${prefix}-${counter}-${Math.random().toString(16).slice(2, 6)}@example.test`;
}

const store = makeStore();

// The academy runs these tests. It runs them in any order, and more than once.
export const tests = [
  {
    name: 'a new user can register',
    run() {
      // 👉 YOUR TURN 1: this test uses a fixed email. Another test or an earlier run may use it too. Use a fresh email.
      const email = 'sam@example.test';
      store.register(email);
      assert.equal(store.has(email), true, 'The new email should be in the store.');
    },
  },
  {
    name: 'registering the same email twice is refused',
    run() {
      // 👉 YOUR TURN 2: the same problem here. Use a fresh email.
      const email = 'sam@example.test';
      store.register(email);
      assert.throws(() => store.register(email), /Email already used/, 'The second sign-up with the same email must be refused.');
    },
  },
];
