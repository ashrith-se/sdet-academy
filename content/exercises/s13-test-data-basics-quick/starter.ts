// Quick win: unique test data.
let counter = 0;

export function uniqueEmail(prefix: string): string {
  counter += 1;
  // 👉 YOUR TURN: put the counter into the email, like ada-1@example.test
  return `${prefix}@example.test`;
}
