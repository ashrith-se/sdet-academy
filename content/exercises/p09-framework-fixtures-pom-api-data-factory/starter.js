// Project 9, part 2: a data factory. File: data/factories.ts in a real project.
// A factory builds test data with good defaults. A test changes only what it cares about.
// All values are synthetic. Emails use the safe domain example.test.

let counter = 0;

// Starts the numbering again. Call it at the start of a test file, so the data is predictable.
export function resetFactories() {
  counter = 0;
}

export function makeUser(overrides = {}) {
  counter += 1;
  return {
    id: 'U' + counter,
    name: 'Test User ' + counter,
    // 👉 YOUR TURN: each user needs its own email. Build it from the counter: user1@example.test, user2@example.test, ...
    email: 'user@example.test',
    country: 'GB',
    ...overrides,
  };
}

// A delivery address that the practice shop accepts.
export function makeAddress(overrides = {}) {
  return { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB', ...overrides };
}
